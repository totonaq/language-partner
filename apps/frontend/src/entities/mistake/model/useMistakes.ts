import { useQuery } from "@tanstack/react-query";
import { listMistakesRequest } from "../api/mistakesApi";

export function useMistakes() {
  return useQuery({
    queryKey: ["mistakes"],
    queryFn: listMistakesRequest,
  });
}
