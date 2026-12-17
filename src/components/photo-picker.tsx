"use client";

import { useEffect, useRef, useState } from "react";
import { Camera } from "lucide-react";
import { toast } from "sonner";
import { auth } from "@/lib/auth";
import { Button } from "./ui/button";

export async function savePhoto(file: File) {
  const { data } = await auth.token();
  if (!data?.token) throw Error("Sign in again to update your photo.");
  const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
  const response = await fetch(api + "/api/profile/avatar", {
    method: "POST",
    headers: { Authorization: "Bearer " + data.token, "Content-Type": file.type },
    body: file,
  });
  const result = await response.json();
  if (!response.ok) throw Error(result.error || "Photo upload failed.");
  const update = await auth.updateUser({ image: result.url });
  if (update.error) throw Error("Could not update your profile photo.");
}

type Props = {
  file: File | null;
  onChange: (value: File | null) => void;
  disabled: boolean;
  current?: string;
};

export function PhotoPicker({ file, onChange, disabled, current }: Props) {
  const input = useRef<HTMLInputElement>(null);
  const preview = useRef<HTMLImageElement>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!file || !preview.current) return;
    const url = URL.createObjectURL(file);
    if (preview.current) preview.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function choose(value: File | null) {
    let message = "";
    if (value && !["image/jpeg", "image/png", "image/webp"].includes(value.type)) {
      message = "Choose a JPG, PNG or WebP photo.";
    } else if (value && (!value.size || value.size > 3 * 1024 * 1024)) {
      message = "Choose a non-empty photo up to 3 MB.";
    }
    setError(message);
    onChange(message ? null : value);
  }

  const src = file || current;
  return (
    <div className="min-w-0 text-sm">
      <p className="font-medium">Profile photo (optional)</p>
      <div className="my-2 flex flex-wrap items-center gap-3">
        <div className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-full bg-accent text-primary">
          {src ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img ref={preview} src={file ? undefined : current} alt="Profile photo preview" className="size-full object-cover" referrerPolicy="no-referrer" />
          ) : <Camera aria-hidden />}
        </div>
        <input type="file" hidden ref={input} aria-label="Profile photo" accept="image/jpeg,image/png,image/webp"
          disabled={disabled} onChange={event => {
            const photo = event.target.files?.[0];
            if (photo) choose(photo);
            event.target.value = "";
          }} />
        <Button disabled={disabled} variant="outline" className="px-4" onClick={() => input.current?.click()}>
          {src ? "Change photo" : "Choose photo"}
        </Button>
        {file && <Button disabled={disabled} variant="ghost" className="px-2" onClick={() => choose(null)}>Remove selection</Button>}
      </div>
      <p className="text-xs font-normal text-muted-foreground">JPG, PNG or WebP up to 3 MB. Photos are hosted on ImgBB and visible to anyone with the link.</p>
      {error && <p role="alert" className="mt-1 text-destructive">{error}</p>}
    </div>
  );
}

export function ProfilePhoto() {
  const { data, refetch } = auth.useSession();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const reason = sessionStorage.getItem("photo-retry");
    if (reason) {
      sessionStorage.removeItem("photo-retry");
      toast.error("Account created. Your photo wasn’t saved.", { description: reason, duration: 8000 });
    }
  }, []);

  async function save() {
    if (!file) return;
    setBusy(true);
    try {
      await savePhoto(file);
      await refetch();
      setFile(null);
      toast.success("Profile photo updated.");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Please retry.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-6 border-t pt-5">
      <PhotoPicker file={file} onChange={setFile} disabled={busy} current={data?.user.image || undefined} />
      {file && <Button className="mt-3" onClick={save} disabled={busy}>{busy ? "Uploading…" : "Save photo"}</Button>}
    </div>
  );
}

