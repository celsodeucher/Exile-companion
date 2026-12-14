import type { ApiResponse,ApiRequest } from "./api";
export type State=ApiResponse<"getState">;
export type Edit=ApiRequest<"updateRun">["edit"];
export type Controls={data:State;save:(edit:Edit)=>Promise<void>;busy:boolean};
