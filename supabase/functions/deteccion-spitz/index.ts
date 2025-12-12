import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface RequestBody {
  input_text: string;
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
  } else {
    return await callGemini(prompt, model);
  }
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
          content: "Eres un experto en patología dermatológica. Siempre devuelves respuestas en formato JSON válido."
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
    const { input_text, model = 'gemini-2.0-flash-exp' }: RequestBody = await req.json();

    if (!input_text || input_text.trim() === "") {
      return new Response(
        JSON.stringify({ error: "El texto de entrada es requerido" }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const prompt = `Eres un experto en patología dermatológica.
Extrae SOLO lo siguiente del informe y estructúralo como JSON válido:

{
  "tipo_spitz": "nevus_spitz | spitz_atipico | melanoma_tipo_spitz | no_spitz",
  "localizacion": "",
  "macroscopia": "",
  "microscopia": {
     "simetria": "",
     "atipia": "",
     "mitosis": "",
     "ulceracion": "",
     "margen_comprometido": ""
  },
  "inmunohistoquimica": {
     "p16": "",
     "ki67": "",
     "hmb45": "",
     "melanA": ""
  },
  "mutaciones": [],
  "diagnostico_final": ""
}

Reglas:
- NO inventes valores.
- Usa exclusivamente la información presente en el texto.
- Si el caso no es relacionado con tumores de Spitz, marca: "tipo_spitz": "no_spitz".

Ejemplos:

1. Nevus de Spitz benigno:
Lesión pigmentada en muslo. Microscopía: proliferación melanocítica compuesta, simétrica, con maduración en profundidad. Mitosis escasas.
IHQ: p16 positivo difuso, Ki67 <5%, HMB45 decreciente en profundidad.
Diagnóstico: Nevus de Spitz benigno.
Respuesta: {"tipo_spitz": "nevus_spitz", "localizacion": "muslo", "microscopia": {"simetria": "sí", "atipia": "leve", "mitosis": "escasas"}, "inmunohistoquimica": {"p16": "positivo difuso", "ki67": "<5%", "hmb45": "decreciente en profundidad"}, "diagnostico_final": "Nevus de Spitz benigno"}

2. Tumor de Spitz atípico:
Biopsia de piel del antebrazo. Lesión melanocítica compuesta, asimétrica, con atipia moderada y focos de mitosis.
IHQ: p16 expresión focal, Ki67 12%, HMB45 patrón superficial.
Diagnóstico: Tumor de Spitz atípico.
Respuesta: {"tipo_spitz": "spitz_atipico", "localizacion": "antebrazo", "microscopia": {"simetria": "no", "atipia": "moderada", "mitosis": "presentes"}, "inmunohistoquimica": {"p16": "focal", "ki67": "12%", "hmb45": "patrón superficial"}, "diagnostico_final": "Tumor de Spitz atípico"}

3. Melanoma tipo Spitz:
Melanoma tipo Spitz en espalda. Lesión ulcerada, asimétrica, alto índice mitótico (20/10 CGA).
IHQ: p16 negativo, Ki67 35%, HMB45 difuso. Mutación identificada: BRAF V600E.
Diagnóstico final: Melanoma tipo Spitz.
Respuesta: {"tipo_spitz": "melanoma_tipo_spitz", "localizacion": "espalda", "microscopia": {"simetria": "no", "atipia": "marcada", "mitosis": "20/10 CGA", "ulceracion": "sí"}, "inmunohistoquimica": {"p16": "negativo", "ki67": "35%", "hmb45": "difuso"}, "mutaciones": ["BRAF V600E"], "diagnostico_final": "Melanoma tipo Spitz"}

Texto a analizar:
${input_text}`;

    const aiResponse = await callAIModel(prompt, model);

    let clasificacionSpitz = {};
    try {
      const jsonMatch = aiResponse.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        clasificacionSpitz = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Error al parsear JSON:", e);
      clasificacionSpitz = { error: "No se pudo extraer JSON de la respuesta" };
    }

    const resultado = {
      clasificacion_spitz: clasificacionSpitz,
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