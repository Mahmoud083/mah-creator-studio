"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { setBrandImage } from "@/lib/actions/brands";
import { publicMediaUrl } from "@/lib/supabase/public-url";
import { Button } from "@/components/ui/button";

const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
  "image/avif": "avif",
};
const MAX_BYTES = 5 * 1024 * 1024;

type Message = { type: "error" | "ok"; text: string };

export function ImageUpload({
  brandId,
  kind,
  currentPath,
}: {
  brandId: string;
  kind: "logo" | "cover";
  currentPath: string | null;
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<Message | null>(null);
  const url = publicMediaUrl(currentPath);

  async function handleFile(file: File) {
    const ext = ALLOWED[file.type];
    if (!ext) {
      setMessage({ type: "error", text: "Use a JPG, PNG, WebP, GIF or AVIF image." });
      return;
    }
    if (file.size > MAX_BYTES) {
      setMessage({ type: "error", text: "Image must be 5 MB or smaller." });
      return;
    }

    setBusy(true);
    setMessage(null);

    const path = `brands/${brandId}/${kind}-${Date.now()}.${ext}`;
    const supabase = createClient();
    const { error: uploadError } = await supabase.storage
      .from("public-media")
      .upload(path, file, { contentType: file.type, cacheControl: "31536000" });

    if (uploadError) {
      setBusy(false);
      setMessage({ type: "error", text: "Upload failed. Check your connection and try again." });
      return;
    }

    const result = await setBrandImage(brandId, kind, path);
    setBusy(false);
    if (result.error) {
      setMessage({ type: "error", text: result.error });
      return;
    }
    setMessage({ type: "ok", text: "Image updated." });
    router.refresh();
  }

  return (
    <div className="space-y-3">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={url}
          alt={kind === "logo" ? "Current logo" : "Current cover"}
          className={
            kind === "logo"
              ? "size-24 rounded-xl border border-border object-cover"
              : "aspect-[3/1] w-full max-w-md rounded-xl border border-border object-cover"
          }
        />
      ) : (
        <p className="text-sm text-muted-foreground">No {kind} image yet.</p>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
        className="sr-only"
        aria-label={`Choose ${kind} image`}
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void handleFile(file);
          e.target.value = "";
        }}
      />
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={busy}
        onClick={() => inputRef.current?.click()}
      >
        {busy ? "Uploading…" : url ? `Replace ${kind}` : `Upload ${kind}`}
      </Button>
      <p className="text-xs text-muted-foreground">JPG, PNG, WebP, GIF or AVIF. Max 5 MB.</p>
      {message && (
        <p
          role={message.type === "error" ? "alert" : "status"}
          className={
            message.type === "error"
              ? "text-sm text-destructive"
              : "text-sm text-muted-foreground"
          }
        >
          {message.text}
        </p>
      )}
    </div>
  );
}