package main

import (
	"bytes"
	"encoding/csv"
	"encoding/json"
	"encoding/xml"
	"fmt"
	"io"
	"regexp"
	"strings"

	"github.com/pelletier/go-toml/v2"
	"gopkg.in/yaml.v3"
)

const modVal int64 = 1_000_000_000_039

func modNorm(x int64) int64 {
	r := x % modVal
	if r < 0 {
		return r + modVal
	}
	return r
}

func hashStr(s string, acc int64) int64 {
	for i := 0; i < len(s); i++ {
		acc = modNorm(acc*131 + int64(s[i]))
	}
	return acc
}

type serviceConfig struct {
	Name     string `json:"name"`
	Contact  string `json:"contact"`
	Port     int64  `json:"port"`
	Replicas int64  `json:"replicas"`
}

func isAsciiAlnum(b byte) bool {
	return (b >= '0' && b <= '9') || (b >= 'A' && b <= 'Z') || (b >= 'a' && b <= 'z')
}

func isValidEmail(s string) bool {
	if len(s) > 254 {
		return false
	}
	parts := strings.Split(s, "@")
	if len(parts) != 2 {
		return false
	}
	user, domain := parts[0], parts[1]
	if len(user) == 0 || len(user) > 64 || strings.HasPrefix(user, ".") || strings.HasSuffix(user, ".") || strings.Contains(user, "..") {
		return false
	}
	for i := 0; i < len(user); i++ {
		b := user[i]
		if !isAsciiAlnum(b) && b != '_' && b != '+' && b != '.' && b != '-' {
			return false
		}
	}
	labels := strings.Split(domain, ".")
	if len(labels) < 2 {
		return false
	}
	for _, lbl := range labels {
		if len(lbl) == 0 || len(lbl) > 63 || !isAsciiAlnum(lbl[0]) || !isAsciiAlnum(lbl[len(lbl)-1]) {
			return false
		}
		for i := 0; i < len(lbl); i++ {
			b := lbl[i]
			if !isAsciiAlnum(b) && b != '-' {
				return false
			}
		}
	}
	return true
}

func validateCfg(c serviceConfig) bool {
	return len(c.Name) > 0 && strings.TrimSpace(c.Name) == c.Name && isValidEmail(c.Contact) && c.Port >= 0 && c.Port <= 65535 && c.Replicas > 0
}

func toInt64(v any) int64 {
	switch x := v.(type) {
	case int:
		return int64(x)
	case int64:
		return x
	case float64:
		return int64(x)
	default:
		return 0
	}
}

func b2i(b bool) int64 {
	if b {
		return 1
	}
	return 0
}

type xmlElem struct {
	name     string
	attrs    []xml.Attr
	children []xmlNode
}

type xmlNode struct {
	elem *xmlElem
	text string
}

func parseXMLDOM(raw string) *xmlElem {
	dec := xml.NewDecoder(strings.NewReader(raw))
	var stack []*xmlElem
	var root *xmlElem
	for {
		tok, err := dec.Token()
		if err == io.EOF {
			break
		}
		if err != nil {
			panic(err)
		}
		switch t := tok.(type) {
		case xml.StartElement:
			el := &xmlElem{name: t.Name.Local, attrs: append([]xml.Attr(nil), t.Attr...)}
			stack = append(stack, el)
		case xml.EndElement:
			el := stack[len(stack)-1]
			stack = stack[:len(stack)-1]
			if len(stack) > 0 {
				parent := stack[len(stack)-1]
				parent.children = append(parent.children, xmlNode{elem: el})
			} else {
				root = el
			}
		case xml.CharData:
			if len(stack) > 0 {
				parent := stack[len(stack)-1]
				parent.children = append(parent.children, xmlNode{text: string(t)})
			}
		}
	}
	return root
}

func writeXMLElem(enc *xml.Encoder, el *xmlElem) {
	_ = enc.EncodeToken(xml.StartElement{Name: xml.Name{Local: el.name}, Attr: el.attrs})
	for _, ch := range el.children {
		if ch.elem != nil {
			writeXMLElem(enc, ch.elem)
		} else {
			_ = enc.EncodeToken(xml.CharData([]byte(ch.text)))
		}
	}
	_ = enc.EncodeToken(xml.EndElement{Name: xml.Name{Local: el.name}})
}

func stringifyXMLDOM(root *xmlElem) string {
	var buf bytes.Buffer
	enc := xml.NewEncoder(&buf)
	writeXMLElem(enc, root)
	_ = enc.Flush()
	return buf.String()
}

func xmlTextContent(el *xmlElem, sb *strings.Builder) {
	for _, ch := range el.children {
		if ch.elem != nil {
			xmlTextContent(ch.elem, sb)
		} else {
			sb.WriteString(ch.text)
		}
	}
}

func xmlFindByTag(el *xmlElem, tag string, out *[]*xmlElem) {
	if el.name == tag {
		*out = append(*out, el)
	}
	for _, ch := range el.children {
		if ch.elem != nil {
			xmlFindByTag(ch.elem, tag, out)
		}
	}
}

func main() {
	j := `{"id":25,"name":"pikachu-東京","tags":["electric","fast"],"stats":{"hp":35,"atk":55,"def":40,"spd":90}}`
	y := "service: gateway\nenabled: true\nport: 8443\nregions:\n  - ap-northeast-1\n  - us-east-1\n  - eu-central-1\nmeta:\n  note: \"hello: world\"\n"
	t := "[package]\nname = \"demo\"\nversion = \"1.0.0\"\nedition = 2026\nfeatures = [\"serde\", \"xml\", \"csv\"]\n\n[profile]\nlto = true\n\n[[bin]]\nname = \"app\"\n\n[[bin]]\nname = \"tool\"\n"
	x := `<root><item id="1"><name>alpha &amp; one</name><val>42</val></item><item id="2"><name>beta</name><val>99</val></item></root>`
	c := "id,name,note\n1,alpha,\"hello, world\"\n2,beta,\"quoted \"\"text\"\"\"\n3,gamma,\"multi\nline\"\n"
	goodCfg := `{"name":"gateway","contact":"ops@example.org","port":8080,"replicas":3}`
	badPort := `{"name":"gateway","contact":"ops@example.org","port":70000,"replicas":3}`
	badEmail := `{"name":"gateway","contact":"not..valid@bad","port":8080,"replicas":3}`

	var s1 int64
	for i := 0; i < 3000; i++ {
		var m1 map[string]any
		_ = json.Unmarshal([]byte(j), &m1)
		b, _ := json.Marshal(m1)
		var m2 map[string]any
		_ = json.Unmarshal(b, &m2)
		id := toInt64(m2["id"])
		name, _ := m2["name"].(string)
		tags, _ := m2["tags"].([]any)
		stats, _ := m2["stats"].(map[string]any)
		spd := toInt64(stats["spd"])
		delta := modNorm(id*1009 + hashStr(name, 0)*31 + int64(len(tags))*13 + spd)
		s1 = modNorm(s1*131 + delta)
	}

	var s2 int64
	for i := 0; i < 2000; i++ {
		var m1 map[string]any
		_ = yaml.Unmarshal([]byte(y), &m1)
		b, _ := yaml.Marshal(m1)
		var m2 map[string]any
		_ = yaml.Unmarshal(b, &m2)
		svc, _ := m2["service"].(string)
		en, _ := m2["enabled"].(bool)
		port := toInt64(m2["port"])
		regs, _ := m2["regions"].([]any)
		meta, _ := m2["meta"].(map[string]any)
		note, _ := meta["note"].(string)
		delta := modNorm(hashStr(svc, 0)*31 + b2i(en)*10007 + port*17 + int64(len(regs))*13 + hashStr(note, 0))
		s2 = modNorm(s2*131 + delta)
	}

	var s3 int64
	for i := 0; i < 2000; i++ {
		var m1 map[string]any
		_ = toml.Unmarshal([]byte(t), &m1)
		b, _ := toml.Marshal(m1)
		var m2 map[string]any
		_ = toml.Unmarshal(b, &m2)
		pkg, _ := m2["package"].(map[string]any)
		name, _ := pkg["name"].(string)
		ed := toInt64(pkg["edition"])
		feats, _ := m2["features"].([]any)
		bins, _ := m2["bin"].([]any)
		prof, _ := m2["profile"].(map[string]any)
		lto, _ := prof["lto"].(bool)
		delta := modNorm(hashStr(name, 0)*31 + ed*13 + int64(len(feats))*7 + int64(len(bins))*1009 + b2i(lto))
		s3 = modNorm(s3*131 + delta)
	}

	var s4 int64
	for i := 0; i < 2000; i++ {
		doc1 := parseXMLDOM(x)
		enc := stringifyXMLDOM(doc1)
		doc2 := parseXMLDOM(enc)
		var items []*xmlElem
		xmlFindByTag(doc2, "item", &items)
		var sum int64
		for _, el := range items {
			var idH int64
			for _, a := range el.attrs {
				if a.Name.Local == "id" {
					idH = hashStr(a.Value, 0)
					break
				}
			}
			var sb strings.Builder
			xmlTextContent(el, &sb)
			sum = modNorm(sum*31 + idH*13 + hashStr(sb.String(), 0))
		}
		delta := modNorm(int64(len(items))*1009 + sum)
		s4 = modNorm(s4*131 + delta)
	}

	var s5 int64
	for i := 0; i < 2000; i++ {
		r1 := csv.NewReader(strings.NewReader(c))
		rows1, _ := r1.ReadAll()
		var buf bytes.Buffer
		w := csv.NewWriter(&buf)
		_ = w.WriteAll(rows1)
		r2 := csv.NewReader(bytes.NewReader(buf.Bytes()))
		rows2, _ := r2.ReadAll()
		var sum int64
		for _, row := range rows2 {
			var rowH int64
			for _, f := range row {
				rowH = hashStr(f, rowH)
			}
			sum = modNorm(sum*31 + int64(len(row))*7 + rowH)
		}
		delta := modNorm(int64(len(rows2))*1009 + sum)
		s5 = modNorm(s5*131 + delta)
	}

	patRe := regexp.MustCompile("^[A-Z]+[0-9]+$")
	var s6 int64
	for i := 0; i < 1500; i++ {
		var cfg1 serviceConfig
		var okScore int64
		if json.Unmarshal([]byte(goodCfg), &cfg1) == nil && validateCfg(cfg1) {
			b, _ := json.Marshal(cfg1)
			var cfg2 serviceConfig
			if json.Unmarshal(b, &cfg2) == nil && validateCfg(cfg2) {
				okScore = modNorm(hashStr(cfg2.Name, 0) + cfg2.Port*13 + cfg2.Replicas*7)
			}
		}
		var bp, be serviceConfig
		rej1 := b2i(json.Unmarshal([]byte(badPort), &bp) != nil || !validateCfg(bp))
		rej2 := b2i(json.Unmarshal([]byte(badEmail), &be) != nil || !validateCfg(be))
		v1 := b2i(isValidEmail("ops+team@example.org"))
		v2 := b2i(isValidEmail("bad..user@example.org"))
		v3 := true
		for j := 0; j < len("tky2026"); j++ {
			if !isAsciiAlnum("tky2026"[j]) {
				v3 = false
			}
		}
		v4 := b2i(strings.TrimSpace("clean text") == "clean text")
		v5 := b2i(patRe.MatchString("SRV42"))
		checks := rej1 + rej2*2 + v1*4 + v2*8 + b2i(v3)*16 + v4*32 + v5*64
		s6 = modNorm(s6*131 + okScore + checks)
	}

	total := modNorm(s1 + s2 + s3 + s4 + s5 + s6)
	fmt.Printf("serde_schema_formats=%d\n", total)
}
