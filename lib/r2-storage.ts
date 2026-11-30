import { DeleteObjectCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";

export type R2Config = {
  accountId: string;
  accessKeyId: string;
  secretAccessKey: string;
  bucketName: string;
  publicUrl: string;
};

let client: S3Client | undefined;

export function getR2Config(): R2Config | null {
  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID?.trim();
  const accessKeyId = process.env.R2_ACCESS_KEY_ID?.trim();
  const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY?.trim();
  const bucketName = process.env.R2_BUCKET_NAME?.trim();
  const publicUrlValue = process.env.R2_PUBLIC_URL?.trim();

  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrlValue) return null;
  if (!/^[a-f\d]{32}$/i.test(accountId)) return null;

  try {
    const publicUrl = new URL(publicUrlValue);
    if (publicUrl.protocol !== "https:" || publicUrl.username || publicUrl.password || publicUrl.search || publicUrl.hash) return null;

    return {
      accountId,
      accessKeyId,
      secretAccessKey,
      bucketName,
      publicUrl: publicUrl.toString().replace(/\/+$/, ""),
    };
  } catch {
    return null;
  }
}

export function isR2Configured() {
  return getR2Config() !== null;
}

function getClient(config: R2Config) {
  if (!client) {
    client = new S3Client({
      region: "auto",
      endpoint: `https://${config.accountId}.r2.cloudflarestorage.com`,
      forcePathStyle: true,
      credentials: {
        accessKeyId: config.accessKeyId,
        secretAccessKey: config.secretAccessKey,
      },
    });
  }
  return client;
}

export function getR2ObjectUrl(config: R2Config, key: string) {
  const encodedKey = key.split("/").map(encodeURIComponent).join("/");
  return `${config.publicUrl}/${encodedKey}`;
}

export function isR2ObjectUrl(config: R2Config, key: string, value: string) {
  return getR2ObjectUrl(config, key) === value;
}

export async function putR2Object(config: R2Config, key: string, body: Uint8Array, contentType: string) {
  await getClient(config).send(new PutObjectCommand({
    Bucket: config.bucketName,
    Key: key,
    Body: body,
    ContentType: contentType,
    CacheControl: "public, max-age=31536000, immutable",
  }));
  return getR2ObjectUrl(config, key);
}

export async function headR2Object(config: R2Config, key: string) {
  return getClient(config).send(new HeadObjectCommand({ Bucket: config.bucketName, Key: key }));
}

export async function readR2Object(config: R2Config, key: string) {
  const object = await getClient(config).send(new GetObjectCommand({ Bucket: config.bucketName, Key: key }));
  if (!object.Body) throw new Error("R2 returned an empty object body.");
  return new Uint8Array(await object.Body.transformToByteArray());
}

export async function deleteR2Object(config: R2Config, key: string) {
  await getClient(config).send(new DeleteObjectCommand({ Bucket: config.bucketName, Key: key }));
}
