package main

import "testing"

func TestBasic(t *testing.T) {
	if got := helloVal(); got != 42 {
		t.Fatalf("got %d, want 42", got)
	}
}
