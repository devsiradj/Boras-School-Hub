import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Document } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useDocuments(year?: string, branch?: string) {
  return useQuery({
    queryKey: [api.documents.list.path, year, branch],
    queryFn: async () => {
      const url = new URL(api.documents.list.path, window.location.origin);
      if (year) url.searchParams.append("year", year);
      if (branch) url.searchParams.append("branch", branch);

      const res = await fetch(url.toString(), { credentials: "include" });
      if (!res.ok) throw new Error("Failed to fetch documents");

      const data = await res.json();
      // Zod custom parse bypasses deep date conversion issues
      return data as Document[];
    },
  });
}

export function useUploadDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (formData: FormData) => {
      const res = await fetch(api.documents.create.path, {
        method: api.documents.create.method,
        body: formData,
        credentials: "include",
        // Do NOT set Content-Type header; browser must set it with multipart boundary
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("غير مصرح لك بالرفع");
        if (res.status === 400) throw new Error("بيانات الملف غير صالحة");
        throw new Error("حدث خطأ أثناء رفع الملف");
      }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path] });
      toast({
        title: "تم الرفع بنجاح",
        description: "تم إضافة الملف إلى المنصة بنجاح.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "فشل الرفع",
        description: error.message,
      });
    },
  });
}

export function useDeleteDocument() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.documents.delete.path, { id });
      const res = await fetch(url, {
        method: api.documents.delete.method,
        credentials: "include",
      });

      if (!res.ok) {
        if (res.status === 401) throw new Error("غير مصرح لك بالحذف");
        throw new Error("حدث خطأ أثناء حذف الملف");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.documents.list.path] });
      toast({
        title: "تم الحذف",
        description: "تم إزالة الملف من المنصة.",
      });
    },
    onError: (error: Error) => {
      toast({
        variant: "destructive",
        title: "فشل الحذف",
        description: error.message,
      });
    },
  });
}
