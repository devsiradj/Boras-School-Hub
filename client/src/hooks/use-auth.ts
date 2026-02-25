import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { type LoginRequest } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useAuth() {
  return useQuery({
    queryKey: [api.auth.me.path],
    queryFn: async () => {
      const res = await fetch(api.auth.me.path, { credentials: "include" });
      if (res.status === 401) {
        return { authenticated: false };
      }
      if (!res.ok) throw new Error("Failed to fetch user");
      const data = await res.json();
      try {
        return api.auth.me.responses[200].parse(data);
      } catch (err) {
        console.error("[Zod] me validation failed:", err);
        return data as { authenticated: boolean; username?: string };
      }
    },
    retry: false,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (credentials: LoginRequest) => {
      const validated = api.auth.login.input.parse(credentials);
      const res = await fetch(api.auth.login.path, {
        method: api.auth.login.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(validated),
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("بيانات الدخول غير صحيحة");
        throw new Error("حدث خطأ أثناء تسجيل الدخول");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.auth.me.path] });
      toast({
        title: "تم تسجيل الدخول بنجاح",
        description: "مرحباً بك في لوحة تحكم الأساتذة",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "فشل تسجيل الدخول",
        description: error.message,
      });
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async () => {
      const res = await fetch(api.auth.logout.path, {
        method: api.auth.logout.method,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Failed to logout");
      return res.json();
    },
    onSuccess: () => {
      queryClient.setQueryData([api.auth.me.path], { authenticated: false });
      toast({
        title: "تم تسجيل الخروج",
        description: "نتمنى لك يوماً سعيداً",
      });
    },
  });
}
