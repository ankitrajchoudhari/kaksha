import { env } from "@/config/env";

/** Sends the file straight to storage through an address the backend signs, so the web server never carries video. */
export async function uploadRecording(sessionId: string, file: File, onProgress: (percent: number) => void): Promise<void> {
  if (env.dataSource === "demo") return onProgress(100);

  const response = await fetch(`/api/recordings/upload-url`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ sessionId, size: file.size, type: file.type }),
  });
  if (!response.ok) throw new Error("The upload couldn't start. Try again.");
  const { url } = await response.json();

  await new Promise<void>((resolve, reject) => {
    // fetch can't report upload progress yet.
    const request = new XMLHttpRequest();
    request.upload.onprogress = (event) => event.lengthComputable && onProgress(Math.round((event.loaded / event.total) * 100));
    request.onload = () => (request.status < 300 ? resolve() : reject(new Error("The upload was refused.")));
    request.onerror = () => reject(new Error("The connection dropped during the upload."));
    request.open("PUT", url);
    request.send(file);
  });
}
