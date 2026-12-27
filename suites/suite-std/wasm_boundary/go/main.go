package main

import (
	"encoding/binary"
	"fmt"
)

const (
	modVal     int64 = 1_000_000_000_039
	headerSize       = 96
)

func makeArena() []byte {
	buf := make([]byte, headerSize)
	copy(buf[0:4], "TKAR")
	binary.LittleEndian.PutUint32(buf[4:8], 1)
	binary.LittleEndian.PutUint32(buf[8:12], 1)
	binary.LittleEndian.PutUint32(buf[12:16], 42)
	binary.LittleEndian.PutUint32(buf[16:20], headerSize)
	binary.LittleEndian.PutUint32(buf[20:24], 0)
	binary.LittleEndian.PutUint32(buf[24:28], headerSize)
	return buf
}

func arenaValid(arena []byte) bool {
	if len(arena) < headerSize {
		return false
	}
	if arena[0] != 'T' || arena[1] != 'K' || arena[2] != 'A' || arena[3] != 'R' {
		return false
	}
	ver := binary.LittleEndian.Uint32(arena[4:8])
	off1 := binary.LittleEndian.Uint32(arena[16:20])
	off2 := binary.LittleEndian.Uint32(arena[24:28])
	n := uint32(len(arena))
	return ver == 1 && off1 >= headerSize && off1 <= n && off2 >= off1 && off2 <= n
}

func main() {
	arena := makeArena()
	var acc int64
	for i := 0; i < 200_000; i++ {
		var ok int64
		if arenaValid(arena) {
			ok = 1
		}
		decls := int64(binary.LittleEndian.Uint32(arena[12:16]))
		acc = (acc*131 + ok + decls) % modVal
	}
	fmt.Printf("wasm_boundary_arena=%d\n", acc)
}
