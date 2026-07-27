import { useRouter } from "next/navigation";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { InferResponseType } from "hono";
import { toast } from "sonner";
import { client } from "@/lib/rpc";

type ResponseType = InferResponseType<(typeof client.api.auth.logout)["$post"]>;

export const useLogout = () => {
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation<ResponseType, Error>({
    mutationFn: async () => {
      const response = await client.api.auth.logout["$post"]();
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          (data &&
            "error" in data &&
            typeof data.error === "string" &&
            data.error) ||
            "Failed to logout",
        );
      }
      return await response.json();
    },
    onSuccess: () => {
      toast.success("Logged out");
      router.refresh();
      // Important: Good to invalidate all queries for next user that logs in
      queryClient.invalidateQueries();
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return mutation;
};
