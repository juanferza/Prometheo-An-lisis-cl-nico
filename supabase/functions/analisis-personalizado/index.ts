import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  input_text: string;
  analisis_id: string;
  model?: string;
}

interface AIResponse {
  text: string;
  inputTokens: number;
  outputTokens: number;
  model: string;
}

async function callAIModel(prompt: string, model: string = 'gemini-2.0-flash-exp'): Promise<AIResponse> {
  if (model.startsWith('gpt-')) {
    return await callOpenAI(prompt, model);
  } else if (model.startsWith('mistral-')) {
    return await callMistral(prompt, model);
  } else {
    return await callGemini(prompt, model);
  }
}

async function callMistral(prompt: string, model: string): Promise<AIResponse> {
  const MISTRAL_API_KEY = Deno.env.get("MISTRAL_API_KEY");
  if (!MISTRAL_API_KEY) {
    throw new Error("MISTRAL_API_KEY no configurada");
  }

  const response = await fetch("https://api.mistral.ai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${MISTRAL_API_KEY}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "system",
          content: "Eres un experto en análisis de informes patológicos. Siempre devuelves respuestas en formato JSON válido."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 2048,
      response_format: { type: "json_object" }
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Error de Mistral:", errorData);
    throw new Error("Error al procesar con Mistral");
  }

  const data = await response.json();
  const responseText = data?.choices?.[0]?.message?.content || "";

  return {
    text: responseText,
    inputTokens: data?.usage?.prompt_tokens || 0,
    outputTokens: data?.usage?.completion_tokens || 0,
    model: model,
  };
}

async function callGemini(prompt: string, model: string): Promise<AIResponse> {
  const GOOGLE_API_KEY = Deno.env.get("GOOGLE_API_KEY");
  if (!GOOGLE_API_KEY) {
    throw new Error("GOOGLE_API_KEY no configurada");
  }

  const geminiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GOOGLE_API_KEY}`;

  const response = await fetch(geminiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{
        parts: [{ text: prompt }]
      }],
      generationConfig: {
        temperature: 0.2,
        topK: 40,
        topP: 0.95,
        maxOutputTokens: 2048,
      },
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Error de Gemini:", errorData);
    throw new Error("Error al procesar con Gemini");
  }

  const data = await response.json();
  const responseText = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";

  return {
    text: responseText,
    inputTokens: data?.usageMetadata?.promptTokenCount || 0,
    outputTokens: data?.usageMetadata?.candidatesTokenCount || 0,
    model: model,
  };
}

async function callOpenAI(prompt: string, model: string): Promise<AIResponse> {
  const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY no configurada");
  }

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${OPENAI_API_KEY}`,
    },
    body: JSON.stringify({
      model: model,
      messages: [
        {
          role: "system",
          content: "Eres un experto en análisis de informes patológicos. Siempre devuelves respuestas en formato JSON válido."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      temperature: 0.2,
      max_tokens: 2048,
      response_format: { type: "json_object" }
    }),
  });

  if (!response.ok) {
    const errorData = await response.text();
    console.error("Error de OpenAI:", errorData);
    throw new Error("Error al procesar con OpenAI");
  }

  const data = await response.json();
  const responseText = data?.choices?.[0]?.message?.content || "";

  return {
    text: responseText,
    inputTokens: data?.usage?.prompt_tokens || 0,
    outputTokens: data?.usage?.completion_tokens || 0,
    model: model,
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { input_text, analisis_id, model = 'gemini-2.0-flash-exp' }: RequestBody = await req.json();

    if (!input_text || input_text.trim() === "") {
      return new Response(
        JSON.stringify({ error: "El texto de entrada es requerido" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    if (!analisis_id) {
      return new Response(
        JSON.stringify({ error: "ID de análisis requerido" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !supabaseKey) {
      return new Response(
        JSON.stringify({ error: "Configuración de Supabase no disponible" }),
        {
          status: 500,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: analisis, error: dbError } = await supabase
      .from("analisis_personalizados")
      .select("*")
      .eq("id", analisis_id)
      .eq("activo", true)
      .maybeSingle();

    if (dbError || !analisis) {
      return new Response(
        JSON.stringify({ error: "Análisis no encontrado" }),
        {
          status: 404,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const promptCompleto = `${analisis.prompt}\n\nTexto a analizar:\n${input_text}`;

    const aiResponse = await callAIModel(promptCompleto, model);

    let resultadoAnalisis = {};
    try {
      const jsonMatch = aiResponse.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        resultadoAnalisis = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Error al parsear JSON:", e);
      resultadoAnalisis = {
        error: "No se pudo extraer JSON de la respuesta",
        respuesta_raw: aiResponse.text
      };
    }

    const resultado = {
      resultado: resultadoAnalisis,
      nombre_analisis: analisis.nombre,
      descripcion: analisis.descripcion,
      modelo: aiResponse.model,
      procesado: true,
      mensaje: "OK",
    };

    return new Response(JSON.stringify(resultado), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error:", error);
    return new Response(
      JSON.stringify({ error: error.message || "Error interno del servidor" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});