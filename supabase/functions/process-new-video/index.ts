import { S3Client, GetObjectCommand } from "npm:@aws-sdk/client-s3";
import { getSignedUrl } from "npm:@aws-sdk/s3-request-presigner";
import { createClient } from 'npm:@supabase/supabase-js';

const B2_KEY_ID = Deno.env.get("B2_KEY_ID");
const B2_APPLICATION_KEY = Deno.env.get("B2_APPLICATION_KEY");
let B2_S3_ENDPOINT = Deno.env.get("B2_S3_ENDPOINT");
const B2_BUCKET_NAME = Deno.env.get("B2_BUCKET_NAME");
const B2_PUBLIC_URL = Deno.env.get("B2_PUBLIC_URL");
const MUX_TOKEN_ID = Deno.env.get("MUX_TOKEN_ID");
const MUX_TOKEN_SECRET = Deno.env.get("MUX_TOKEN_SECRET");

// Ensure S3 Endpoint has protocol (prevents 'Invalid URL' error)
if (B2_S3_ENDPOINT && !B2_S3_ENDPOINT.startsWith("http")) {
  B2_S3_ENDPOINT = `https://${B2_S3_ENDPOINT}`;
}

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type'
};

const supabaseAdmin = createClient(
  Deno.env.get('SUPABASE_URL') ?? '',
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
);

const s3 = new S3Client({
  region: "eu-central-003",
  endpoint: B2_S3_ENDPOINT,
  credentials: {
    accessKeyId: B2_KEY_ID!,
    secretAccessKey: B2_APPLICATION_KEY!
  }
});

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return new Response('Method Not Allowed', {
      status: 405,
      headers: corsHeaders
    });
  }

  try {
    const { filename, userId } = await req.json();

    if (!filename || !userId) {
      return new Response(JSON.stringify({ error: 'Missing filename or userId' }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    // Step 1: Generate a signed URL for Mux to download the video from B2
    const command = new GetObjectCommand({
      Bucket: B2_BUCKET_NAME,
      Key: filename
    });

    const signedReadUrl = await getSignedUrl(s3, command, {
      expiresIn: 900 // 15 minutes
    });

    // Step 2: Construct public URL for database storage
    let publicB2Url: string;
    if (B2_PUBLIC_URL && B2_PUBLIC_URL.trim()) {
      const publicBase = B2_PUBLIC_URL.replace(/\/$/, '');
      publicB2Url = `${publicBase}/${B2_BUCKET_NAME}/${filename}`;
    } else {
      const endpointDomain = B2_S3_ENDPOINT!.replace(/^https?:\/\//, '').replace(/\/$/, '');
      publicB2Url = `https://${endpointDomain}/${B2_BUCKET_NAME}/${filename}`;
    }

    // Step 3: Call Mux API to create an asset
    const muxResponse = await fetch("https://api.mux.com/video/v1/assets", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + btoa(`${MUX_TOKEN_ID}:${MUX_TOKEN_SECRET}`)
      },
      body: JSON.stringify({
        input: { url: signedReadUrl },
        playback_policy: ["public"]
      })
    });

    const muxData = await muxResponse.json();

    if (!muxData.data || !muxData.data.id) {
      console.error('Mux error response:', muxData);
      return new Response(JSON.stringify({ error: 'Failed to create Mux asset', details: muxData }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    const assetId = muxData.data.id;

    // Step 4: Insert record into video_uploads table
    const { error: dbError } = await supabaseAdmin
      .from('video_uploads')
      .insert([
        {
          user_id: userId,
          filename: filename,
          b2_url: publicB2Url,
          asset_id: assetId,
          status: 'processing'
        }
      ]);

    if (dbError) {
      console.error("Database insert error:", dbError);
      return new Response(JSON.stringify({ error: dbError.message }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      });
    }

    return new Response(JSON.stringify(muxData), {
      status: 200,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  } catch (error) {
    console.error('Process video error:', error);
    return new Response(JSON.stringify({
      error: error instanceof Error ? error.message : 'Failed to process video'
    }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" }
    });
  }
});
