package main

import (
	"context"
	"errors"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"telegram-hub-router/handlers"
	"time"
)

const (
	defaultAdress = "0.0.0.0:5000"
	corsOrigin    = "*"
	corsMethods   = "POST, GET, OPTIONS"
	corsHeaders   = "Content-Type"
)

func corsMiddleware(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", corsOrigin)
		w.Header().Set("Access-Control-Allow-Methods", corsMethods)
		w.Header().Set("Access-Control-Allow-Headers", corsHeaders)

		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusOK)
			return
		}

		next.ServeHTTP(w, r)
	})
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /hello", HelloWorld)
	mux.HandleFunc("POST /api/worker/", handlers.WorkerHandler)
	mux.HandleFunc("GET /api/worker/", handlers.WorkerHandler)

	server := &http.Server{
		Addr:              defaultAdress,
		Handler:           corsMiddleware(mux),
		ReadHeaderTimeout: 2 * time.Second,
		ReadTimeout:       7 * time.Second,
		WriteTimeout:      13 * time.Second,
		IdleTimeout:       90 * time.Second,
	}

	fmt.Printf("Server running on %v\n", defaultAdress)
	go func() {
		if err := server.ListenAndServe(); err != nil && !errors.Is(err, http.ErrServerClosed) {
			log.Fatalf("HTTP Error %v", err)
		}
	}()

	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)

	defer cancel()

	fmt.Println("Shutting down...")
	if err := server.Shutdown(ctx); err != nil {
		fmt.Printf("Shutdowned with problems: %v\n", err)
	}
}

func HelloWorld(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintln(w, "Hello World!")
}
