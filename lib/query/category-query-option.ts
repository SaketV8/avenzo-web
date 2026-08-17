import { HTTPError } from "ky";
import { authApi } from "../auth/api-client";
import { queryOptions, useMutation } from "@tanstack/react-query";
import { toast } from "@/components/ui/toast";
import { getQueryClient } from "../get-query-client";

export interface Category {
  id: number;
  name: string;
}

export const categoriesQueryOptions = queryOptions({
  queryKey: ["categories"],
  staleTime: 10 * 60 * 1000, // 10 min
  queryFn: async (): Promise<Category[]> => {
    try {
      return await authApi.get("category").json<Category[]>();
    } catch (err) {
      if (err instanceof HTTPError) {
        throw new Error("Failed to fetch categories");
      }
      throw err;
    }
  },
});

// ============= use mutation =============== //

export function useCreateCategory() {
  const queryClient = getQueryClient();

  return useMutation({
    mutationFn: async (name: string): Promise<Category> => {
      return await authApi
        .post("category", { json: { name } })
        .json<Category>();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.add({
        type: "success",
        description: "Category created.",
        priority: "high",
      });
    },
    onError: (err) => {
      if (err instanceof HTTPError) {
        toast.add({
          type: "error",
          description: "Failed to create category.",
          priority: "high",
        });
      }
      throw err;
    },
  });
}
