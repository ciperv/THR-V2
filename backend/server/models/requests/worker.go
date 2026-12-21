package requests

type StartWorkerRequest struct {
	Networks []string `json:"message"`
}

type WriteConfigRequest struct {
	apiHash      string `json:"apiHash"`
	sourceId     string `json:"sourceId"`
	messageDelay string `json:"messageDelay"`
	apiId        string `json:"apiId"`
	phoneNumber  string `json:"phoneNumber"`
	password     string `json:"password"`
}
