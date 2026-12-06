package handlers

import (
	"encoding/json"
	"fmt"
	"net/http"
	"telegram-hub-router/models/requests"
)

func WorkerHandler(w http.ResponseWriter, r *http.Request) {
	switch r.URL.Path {
	case "/api/worker/start":
		Start(w, r)
	default:
		http.NotFound(w, r)
	}
}

func Start(w http.ResponseWriter, r *http.Request) {
	if r.Method != http.MethodPost {
		http.Error(w, "method not allowed", http.StatusMethodNotAllowed)
		return
	}

	var req requests.StartWorkerRequest

	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		http.Error(w, "invalid json", http.StatusBadRequest)
		return
	}

	for i := range req.Networks {
		fmt.Println(req.Networks[i])
	}

	res := requests.StartWorkerRequest{
		Networks: []string{"Json is saved"},
	}

	w.Header().Set("Content-Type", "application/json")
	if err := json.NewEncoder(w).Encode(res); err != nil {
		http.Error(w, "failed to encode", http.StatusInternalServerError)
		return
	}
}
