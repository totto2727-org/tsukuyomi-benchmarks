package main

import (
	"crypto/tls"
	"crypto/x509"
	"encoding/json"
	"flag"
	"fmt"
	"io"
	"net"
	"net/http"
	"os"
	"sort"
	"strconv"
	"strings"
	"sync"
	"sync/atomic"
	"time"
)

type itemPayload struct {
	ID       uint64 `json:"id"`
	Tag      string `json:"tag"`
	Checksum uint64 `json:"checksum"`
}

func benchMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("x-bench-mw", "ok")
		next.ServeHTTP(w, r)
	})
}

func runServer(proto, certPath, keyPath string) {
	mux := http.NewServeMux()
	mux.HandleFunc("/api/item/", func(w http.ResponseWriter, r *http.Request) {
		idStr := strings.TrimPrefix(r.URL.Path, "/api/item/")
		id, err := strconv.ParseUint(idStr, 10, 64)
		if err != nil {
			w.WriteHeader(http.StatusNotFound)
			_, _ = w.Write([]byte(`{"error":"not_found"}`))
			return
		}
		payload := itemPayload{
			ID:       id,
			Tag:      "item_" + strconv.FormatUint(id, 10),
			Checksum: id*131 + 17,
		}
		body, err := json.Marshal(payload)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		w.Header().Set("content-type", "application/json")
		_, _ = w.Write(body)
	})

	ln, err := net.Listen("tcp", "127.0.0.1:0")
	if err != nil {
		panic(err)
	}
	port := ln.Addr().(*net.TCPAddr).Port
	srv := &http.Server{Handler: benchMiddleware(mux)}

	if proto == "h2" {
		cert, err := tls.LoadX509KeyPair(certPath, keyPath)
		if err != nil {
			panic(err)
		}
		srv.TLSConfig = &tls.Config{
			Certificates: []tls.Certificate{cert},
			NextProtos:   []string{"h2", "http/1.1"},
		}
		fmt.Printf("READY url=https://127.0.0.1:%d\n", port)
		tlsLn := tls.NewListener(ln, srv.TLSConfig)
		_ = srv.Serve(tlsLn)
	} else {
		fmt.Printf("READY url=http://127.0.0.1:%d\n", port)
		_ = srv.Serve(ln)
	}
}

func percentile(sorted []float64, p float64) float64 {
	if len(sorted) == 0 {
		return 0
	}
	idx := int(float64(len(sorted))*p+0.999999) - 1
	if idx < 0 {
		idx = 0
	}
	if idx >= len(sorted) {
		idx = len(sorted) - 1
	}
	return sorted[idx]
}

func runClient(proto, baseURL, caPath string, concurrency, totalRequests int) {
	tr := &http.Transport{
		MaxIdleConns:        concurrency * 2,
		MaxIdleConnsPerHost: concurrency * 2,
		MaxConnsPerHost:     concurrency * 2,
		ForceAttemptHTTP2:   proto == "h2",
	}
	if proto == "h2" {
		caPEM, err := os.ReadFile(caPath)
		if err != nil {
			panic(err)
		}
		pool := x509.NewCertPool()
		pool.AppendCertsFromPEM(caPEM)
		tr.TLSClientConfig = &tls.Config{
			RootCAs:    pool,
			NextProtos: []string{"h2", "http/1.1"},
		}
	}
	client := &http.Client{Transport: tr, Timeout: 15 * time.Second}
	base := strings.TrimRight(baseURL, "/")

	var counter uint64
	var errCount uint64
	var h2Seen uint64
	allLats := make([][]float64, concurrency)
	var wg sync.WaitGroup

	t0 := time.Now()
	for w := 0; w < concurrency; w++ {
		wg.Add(1)
		go func(worker int) {
			defer wg.Done()
			lats := make([]float64, 0, totalRequests/concurrency+1)
			for {
				idx := atomic.AddUint64(&counter, 1) - 1
				if int(idx) >= totalRequests {
					break
				}
				id := (idx % 1000) + 1
				reqURL := fmt.Sprintf("%s/api/item/%d", base, id)
				reqT0 := time.Now()
				resp, err := client.Get(reqURL)
				elapsed := float64(time.Since(reqT0).Nanoseconds()) / 1e6
				if err != nil {
					atomic.AddUint64(&errCount, 1)
					continue
				}
				body, readErr := io.ReadAll(resp.Body)
				_ = resp.Body.Close()
				if resp.ProtoMajor == 2 {
					atomic.AddUint64(&h2Seen, 1)
				}
				if readErr != nil || resp.StatusCode != http.StatusOK || resp.Header.Get("x-bench-mw") != "ok" {
					atomic.AddUint64(&errCount, 1)
					continue
				}
				var p itemPayload
				if err := json.Unmarshal(body, &p); err != nil || p.ID != id || p.Checksum != id*131+17 {
					atomic.AddUint64(&errCount, 1)
					continue
				}
				lats = append(lats, elapsed)
			}
			allLats[worker] = lats
		}(w)
	}
	wg.Wait()
	totalSecs := time.Since(t0).Seconds()

	flat := make([]float64, 0, totalRequests)
	for _, part := range allLats {
		flat = append(flat, part...)
	}
	sort.Float64s(flat)

	okCount := len(flat)
	rps := 0.0
	if totalSecs > 0 {
		rps = float64(okCount) / totalSecs
	}
	errPct := 0.0
	if totalRequests > 0 {
		errPct = float64(errCount) * 100.0 / float64(totalRequests)
	}
	negProto := "HTTP/1.1"
	if h2Seen > 0 {
		negProto = "HTTP/2"
	}

	fmt.Printf("req_per_sec=%.2f\n", rps)
	fmt.Printf("p50_ms=%.3f\n", percentile(flat, 0.50))
	fmt.Printf("p95_ms=%.3f\n", percentile(flat, 0.95))
	fmt.Printf("p99_ms=%.3f\n", percentile(flat, 0.99))
	fmt.Printf("error_rate_pct=%.2f\n", errPct)
	fmt.Printf("total_requests=%d\n", okCount)
	fmt.Printf("negotiated_protocol=%s\n", negProto)
	fmt.Printf("checksum_verified=%v\n", errCount == 0 && okCount == totalRequests)
}

func main() {
	mode := flag.String("mode", "server", "server or client")
	proto := flag.String("proto", "h1", "h1 or h2")
	cert := flag.String("cert", "", "server cert path")
	key := flag.String("key", "", "server key path")
	url := flag.String("url", "", "base url")
	ca := flag.String("ca", "", "ca cert path")
	concurrency := flag.Int("concurrency", 1, "concurrency")
	requests := flag.Int("requests", 400, "total requests")
	flag.Parse()

	if *mode == "server" {
		runServer(*proto, *cert, *key)
	} else {
		runClient(*proto, *url, *ca, *concurrency, *requests)
	}
}
