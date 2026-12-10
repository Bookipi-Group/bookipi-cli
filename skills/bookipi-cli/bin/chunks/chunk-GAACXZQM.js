import { createRequire as __bookipiCreateRequire } from 'node:module';
const require = __bookipiCreateRequire(import.meta.url);
import {
  bookipiGraphql
} from "./chunk-23ZQXUT2.js";

// src/usecases/item/uploadItemImage.ts
import fs2 from "node:fs";
import path2 from "node:path";
import { randomUUID } from "node:crypto";

// src/core/api/s3Upload.ts
import fs from "fs";
import path from "path";
function parsePresignFields(raw) {
  if (typeof raw !== "string") {
    if (raw && typeof raw === "object") return raw;
    throw new Error("Presign response had a malformed `fields` payload \u2014 cannot build the S3 form.");
  }
  try {
    return JSON.parse(raw);
  } catch {
    throw new Error("Presign response had a malformed `fields` payload \u2014 cannot build the S3 form.");
  }
}
async function postToS3(filePath, presigned, contentType, opts = {}) {
  const { addContentTypeField = true } = opts;
  const form = new FormData();
  let serverProvidedContentType = false;
  for (const [name, value] of Object.entries(presigned.fields)) {
    if (name.toLowerCase() === "content-type") serverProvidedContentType = true;
    form.append(name, value);
  }
  if (!serverProvidedContentType && addContentTypeField) {
    form.append("Content-Type", contentType);
  }
  const fileBuf = fs.readFileSync(filePath);
  const blob = new Blob([new Uint8Array(fileBuf)], { type: contentType });
  form.append("file", blob, path.basename(filePath));
  const MAX_ATTEMPTS = 3;
  const BACKOFF_MS = [0, 1e3, 3e3];
  let lastError = null;
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt++) {
    if (BACKOFF_MS[attempt]) {
      await new Promise((r) => setTimeout(r, BACKOFF_MS[attempt]));
      process.stderr.write(
        `  \u2022 Upload retry ${attempt + 1}/${MAX_ATTEMPTS}...
`
      );
    }
    let res;
    try {
      res = await fetch(presigned.url, {
        method: "POST",
        body: form
      });
    } catch (err) {
      const cause = err?.cause?.message || err?.cause?.code || err?.message || "unknown";
      let host = "the image upload host";
      try {
        host = new URL(presigned.url).host;
      } catch {
      }
      lastError = new Error(
        `Image upload couldn't reach ${host} (${cause}). This is almost certainly a network-policy block, not a problem with the file or the command \u2014 the upload goes directly to Amazon S3. Fix: add *.s3.amazonaws.com to your environment's allowed domains (Cowork / Claude org: Settings \u2192 Capabilities \u2192 Code execution \u2192 Additional allowed domains). Everything else works because it uses Bookipi's own API host, which is already allowed.`
      );
      continue;
    }
    if (res.status === 204 || res.status === 201 || res.status === 200) {
      return;
    }
    const body = await res.text().catch(() => "");
    lastError = new Error(
      `S3 upload failed (HTTP ${res.status}): ${body.slice(0, 500)}`
    );
    if (res.status < 500) {
      break;
    }
  }
  throw lastError ?? new Error("S3 upload failed");
}

// src/usecases/item/uploadItemImage.ts
var EXT_TO_CONTENT_TYPE = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg"
};
var GET_ITEM_IMAGE_UPLOAD_URL_MUTATION = `
  mutation GetItemAttachedImageUploadUrl($contentType: String!, $filename: String!) {
    getItemAttachedImageUploadUrl(contentType: $contentType, filename: $filename) {
      url
      fields
    }
  }
`;
async function uploadItemImage(filePath) {
  if (!fs2.existsSync(filePath)) {
    throw new Error(`File not found: ${filePath}`);
  }
  const ext = path2.extname(filePath).replace(/^\./, "").toLowerCase();
  const contentType = EXT_TO_CONTENT_TYPE[ext];
  if (!contentType) {
    throw new Error(
      `Item photos accept png/jpg/jpeg only (got ".${ext}"). Convert first \u2014 e.g. on macOS: sips -s format jpeg <file> --out <file>.jpg`
    );
  }
  const filename = randomUUID();
  const data = await bookipiGraphql({
    query: GET_ITEM_IMAGE_UPLOAD_URL_MUTATION,
    variables: { contentType, filename }
  });
  const raw = data.getItemAttachedImageUploadUrl;
  let fields = raw.fields;
  if (typeof fields === "string") {
    try {
      fields = JSON.parse(fields);
    } catch {
      throw new Error(
        "Item image presign response had a malformed `fields` payload \u2014 cannot build the S3 form."
      );
    }
  }
  await postToS3(filePath, { url: raw.url, fields }, contentType, {
    addContentTypeField: false
  });
  return { filename, contentType };
}

export {
  parsePresignFields,
  postToS3,
  uploadItemImage
};
