package main

import (
	"bytes"
	"encoding/json"
	"fmt"
	"strconv"
	"strings"
)

const (
	modVal             int64 = 1_000_000_000_039
	codeMethodNotFound int64 = -32601
	codeInvalidParams  int64 = -32602
	codeUnauthorized   int64 = -32002
)

func normMod(x int64) int64 {
	m := x % modVal
	if m < 0 {
		return m + modVal
	}
	return m
}

type jsonRpcErrObj struct {
	Code    int64  `json:"code"`
	Message string `json:"message"`
	Data    any    `json:"data,omitempty"`
}

type jsonRpcMsg struct {
	Jsonrpc string         `json:"jsonrpc"`
	ID      *int64         `json:"id,omitempty"`
	Method  string         `json:"method,omitempty"`
	Params  map[string]any `json:"params,omitempty"`
	Result  *int64         `json:"result,omitempty"`
	Error   *jsonRpcErrObj `json:"error,omitempty"`
}

type frameDecoder struct {
	buf        []byte
	contentLen int
	hasLen     bool
}

func (d *frameDecoder) feedMessages(chunk []byte) []jsonRpcMsg {
	d.buf = append(d.buf, chunk...)
	var out []jsonRpcMsg
	for {
		if !d.hasLen {
			idx := bytes.Index(d.buf, []byte("\r\n\r\n"))
			if idx < 0 {
				break
			}
			header := string(d.buf[:idx])
			for _, line := range strings.Split(header, "\r\n") {
				if rest, ok := strings.CutPrefix(line, "Content-Length:"); ok {
					n, err := strconv.Atoi(strings.TrimSpace(rest))
					if err != nil {
						panic(err)
					}
					d.contentLen = n
					d.hasLen = true
				}
			}
			d.buf = d.buf[idx+4:]
		}
		if d.hasLen {
			if len(d.buf) < d.contentLen {
				break
			}
			body := d.buf[:d.contentLen]
			d.buf = d.buf[d.contentLen:]
			d.hasLen = false
			var msg jsonRpcMsg
			if err := json.Unmarshal(body, &msg); err != nil {
				panic(err)
			}
			out = append(out, msg)
		}
	}
	return out
}

func encodeFrame(msg jsonRpcMsg) string {
	b, err := json.Marshal(msg)
	if err != nil {
		panic(err)
	}
	return fmt.Sprintf("Content-Length: %d\r\n\r\n%s", len(b), string(b))
}

func asInt64(v any) int64 {
	if f, ok := v.(float64); ok {
		return int64(f)
	}
	return 0
}

func dispatchJsonRpc(msg jsonRpcMsg) *jsonRpcMsg {
	if msg.ID == nil {
		return nil
	}
	id := *msg.ID
	switch msg.Method {
	case "math.score":
		if msg.Params == nil {
			return &jsonRpcMsg{Jsonrpc: "2.0", ID: &id, Error: &jsonRpcErrObj{Code: codeInvalidParams, Message: "missing params"}}
		}
		a := asInt64(msg.Params["a"])
		b := asInt64(msg.Params["b"])
		res := (a*131 + b*17 + 7) % 1_000_003
		return &jsonRpcMsg{Jsonrpc: "2.0", ID: &id, Result: &res}
	case "text.digest":
		if msg.Params == nil {
			return &jsonRpcMsg{Jsonrpc: "2.0", ID: &id, Error: &jsonRpcErrObj{Code: codeInvalidParams, Message: "missing params"}}
		}
		tag, _ := msg.Params["tag"].(string)
		seed := asInt64(msg.Params["seed"])
		res := (int64(len(tag))*97 + seed*31 + 13) % 1_000_003
		return &jsonRpcMsg{Jsonrpc: "2.0", ID: &id, Result: &res}
	default:
		return &jsonRpcMsg{Jsonrpc: "2.0", ID: &id, Error: &jsonRpcErrObj{Code: codeMethodNotFound, Message: "method not found: " + msg.Method}}
	}
}

func benchPhase1() int64 {
	var wire strings.Builder
	wire.Grow(131_072)
	for i := int64(0); i < 1000; i++ {
		id := i + 1
		var msg jsonRpcMsg
		if i%25 == 24 {
			msg = jsonRpcMsg{Jsonrpc: "2.0", ID: &id, Method: "unknown.op"}
		} else if i%2 == 0 {
			msg = jsonRpcMsg{
				Jsonrpc: "2.0",
				ID:      &id,
				Method:  "math.score",
				Params:  map[string]any{"a": (i*37 + 13) % 10_007, "b": (i*19 + 5) % 10_007},
			}
		} else {
			msg = jsonRpcMsg{
				Jsonrpc: "2.0",
				ID:      &id,
				Method:  "text.digest",
				Params:  map[string]any{"tag": fmt.Sprintf("item_%d", i%97), "seed": (i*23 + 11) % 10_007},
			}
		}
		wire.WriteString(encodeFrame(msg))
	}
	for j := int64(0); j < 200; j++ {
		wire.WriteString(encodeFrame(jsonRpcMsg{
			Jsonrpc: "2.0",
			Method:  "metrics.tick",
			Params:  map[string]any{"delta": (j*7 + 3) % 100},
		}))
	}

	raw := []byte(wire.String())
	dec := &frameDecoder{}
	pending := make(map[string]string)
	var acc int64
	count := 0
	for pos := 0; pos < len(raw); pos += 53 {
		end := min(pos+53, len(raw))
		msgs := dec.feedMessages(raw[pos:end])
		for _, msg := range msgs {
			if msg.ID != nil {
				idInt := *msg.ID
				key := "i:" + strconv.FormatInt(idInt, 10)
				pending[key] = msg.Method
				if resp := dispatchJsonRpc(msg); resp != nil {
					methodName := pending[key]
					delete(pending, key)
					b, err := json.Marshal(resp)
					if err != nil {
						panic(err)
					}
					var round jsonRpcMsg
					if err := json.Unmarshal(b, &round); err != nil {
						panic(err)
					}
					var valOrCode int64
					if round.Result != nil {
						valOrCode = *round.Result
					} else if round.Error != nil {
						valOrCode = round.Error.Code
					}
					step1 := (acc*131 + idInt) % modVal
					acc = (step1*131 + normMod(valOrCode) + int64(len(methodName))) % modVal
				}
			} else {
				acc = (acc*131 + int64(len(msg.Method)) + 1) % modVal
			}
			count++
		}
	}
	var okFlag int64
	if len(dec.buf) == 0 && !dec.hasLen && len(pending) == 0 && count == 1200 {
		okFlag = 1
	}
	return (acc*131 + okFlag) % modVal
}

type rpcRequest struct {
	ID      string            `json:"id"`
	Tag     string            `json:"tag"`
	Payload any               `json:"payload"`
	Headers map[string]string `json:"headers"`
}

type rpcErrInfo struct {
	Kind    string `json:"kind"`
	Code    int64  `json:"code"`
	Message string `json:"message"`
}

type rpcResponse struct {
	ID      string      `json:"id"`
	Success *int64      `json:"success,omitempty"`
	Failure *rpcErrInfo `json:"failure,omitempty"`
}

type rpcBatchReq struct {
	Requests []rpcRequest `json:"requests"`
}

type rpcBatchResp struct {
	Responses []rpcResponse `json:"responses"`
}

type telemetry struct {
	spans    []string
	counters map[string]int64
}

func (t *telemetry) dispatchOne(req rpcRequest) rpcResponse {
	auth := req.Headers["Authorization"]
	var resp rpcResponse
	if auth != "Bearer bench-tok-42" {
		resp = rpcResponse{ID: req.ID, Failure: &rpcErrInfo{Kind: "Unauthorized", Code: codeUnauthorized, Message: "unauthorized"}}
	} else {
		switch req.Tag {
		case "order.price":
			arr := req.Payload.([]any)
			v := (asInt64(arr[0])*asInt64(arr[1]) + asInt64(arr[2])) % 1_000_003
			resp = rpcResponse{ID: req.ID, Success: &v}
		case "order.check":
			s := req.Payload.(string)
			v := (int64(len(s))*131 + 17) % 1_000_003
			resp = rpcResponse{ID: req.ID, Success: &v}
		default:
			resp = rpcResponse{ID: req.ID, Failure: &rpcErrInfo{Kind: "MethodNotFound", Code: codeMethodNotFound, Message: "unknown RPC method: " + req.Tag}}
		}
	}
	status := "ok"
	if resp.Failure != nil {
		status = "error"
	}
	t.spans = append(t.spans, "svc/"+req.Tag)
	t.counters["rpc_calls_total:"+status]++
	return resp
}

func (t *telemetry) dispatchBatch(batch rpcBatchReq) rpcBatchResp {
	resps := make([]rpcResponse, len(batch.Requests))
	for i, req := range batch.Requests {
		resps[i] = t.dispatchOne(req)
	}
	return rpcBatchResp{Responses: resps}
}

func extractRpcVal(resp rpcResponse) int64 {
	if resp.Success != nil {
		return *resp.Success
	}
	if resp.Failure != nil {
		return resp.Failure.Code
	}
	return 0
}

func benchPhase2() (int64, int64) {
	tel := &telemetry{counters: make(map[string]int64)}
	authHdr := map[string]string{"Authorization": "Bearer bench-tok-42"}

	var c2a int64
	for i := int64(0); i < 500; i++ {
		hdr := authHdr
		if i%10 == 9 {
			hdr = map[string]string{}
		}
		var req rpcRequest
		if i%2 == 0 {
			req = rpcRequest{
				ID:      "u-" + strconv.FormatInt(i, 10),
				Tag:     "order.price",
				Payload: []int64{(i*13 + 7) % 997, (i*17 + 3) % 997, i % 97},
				Headers: hdr,
			}
		} else {
			req = rpcRequest{
				ID:      "u-" + strconv.FormatInt(i, 10),
				Tag:     "order.check",
				Payload: fmt.Sprintf("ord_%d", i%199),
				Headers: hdr,
			}
		}
		bReq, err := json.Marshal(req)
		if err != nil {
			panic(err)
		}
		var decReq rpcRequest
		if err := json.Unmarshal(bReq, &decReq); err != nil {
			panic(err)
		}
		resp := tel.dispatchOne(decReq)
		bResp, err := json.Marshal(resp)
		if err != nil {
			panic(err)
		}
		var decResp rpcResponse
		if err := json.Unmarshal(bResp, &decResp); err != nil {
			panic(err)
		}
		c2a = (c2a*131 + normMod(extractRpcVal(decResp)) + (i + 1)) % modVal
	}

	var c2bRaw int64
	for b := int64(0); b < 50; b++ {
		reqs := make([]rpcRequest, 10)
		for k := int64(0); k < 10; k++ {
			idx := b*10 + k
			if k == 9 {
				reqs[k] = rpcRequest{ID: "b-" + strconv.FormatInt(idx, 10), Tag: "missing.op", Payload: nil, Headers: authHdr}
			} else if idx%2 == 0 {
				reqs[k] = rpcRequest{
					ID:      "b-" + strconv.FormatInt(idx, 10),
					Tag:     "order.price",
					Payload: []int64{(idx*13 + 7) % 997, (idx*17 + 3) % 997, idx % 97},
					Headers: authHdr,
				}
			} else {
				reqs[k] = rpcRequest{
					ID:      "b-" + strconv.FormatInt(idx, 10),
					Tag:     "order.check",
					Payload: fmt.Sprintf("ord_%d", idx%199),
					Headers: authHdr,
				}
			}
		}
		bReq, err := json.Marshal(rpcBatchReq{Requests: reqs})
		if err != nil {
			panic(err)
		}
		var decReq rpcBatchReq
		if err := json.Unmarshal(bReq, &decReq); err != nil {
			panic(err)
		}
		batchResp := tel.dispatchBatch(decReq)
		bResp, err := json.Marshal(batchResp)
		if err != nil {
			panic(err)
		}
		var decResp rpcBatchResp
		if err := json.Unmarshal(bResp, &decResp); err != nil {
			panic(err)
		}
		for _, resp := range decResp.Responses {
			c2bRaw = (c2bRaw*131 + normMod(extractRpcVal(resp))) % modVal
		}
	}

	spanCount := int64(len(tel.spans))
	c2b := (c2bRaw*131 + spanCount) % modVal
	return c2a, c2b
}

func main() {
	c1 := benchPhase1()
	c2a, c2b := benchPhase2()
	total := ((c1*131+c2a)%modVal*131 + c2b) % modVal
	fmt.Printf("jsonrpc_rpc_dispatch=%d\n", total)
}
