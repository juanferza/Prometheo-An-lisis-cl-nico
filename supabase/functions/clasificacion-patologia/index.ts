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

    const prompt = `Extrae la información del informe de patología y devuélvela como JSON estructurado con los siguientes campos:

- administrativo
- paciente
- remitente
- muestra
- macroscopia
- microscopia
- inmunohistoquimica
- diagnostico
- recomendaciones
- patologos

Reglas:
- Devuelve SIEMPRE un JSON válido.
- No generes datos inventados.
- Usa exclusivamente información presente en el texto.

Ejemplo de salida:
{
  "administrativo": {
    "numero_informe": "25P20031",
    "fecha_ingreso": "03/02/2025",
    "fecha_validacion": "06/02/2025",
    "tipo_informe": "INFORME ANATOMOPATOLÓGICO"
  },
  "paciente": {
    "nombre": "LUZ MERY RÍOS",
    "documento": "CC 43829102",
    "edad": "54 años",
    "sexo": "Femenino"
  },
  "remitente": {
    "nombre": "Dra. Sandra Valderrama",
    "especialidad": "Mastología"
  },
  "muestra": {
    "tipo": "Cilindros de tejido fibroadiposo",
    "localizacion": "Mama izquierda"
  },
  "macroscopia": "Se reciben tres cilindros de tejido fibroadiposo.",
  "microscopia": {
    "patron": "Carcinoma ductal infiltrante",
    "grado": "II"
  },
  "inmunohistoquimica": {
    "positivos": ["ER", "PR"],
    "negativos": ["HER2"]
  },
  "diagnostico": "Carcinoma ductal infiltrante, grado II (Nottingham).",
  "recomendaciones": "",
  "patologos": []
}

Texto a analizar:
${input_text}`;

    const aiResponse = await callAIModel(prompt, model);

    let atributos = {};
    try {
      const jsonMatch = aiResponse.text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        atributos = JSON.parse(jsonMatch[0]);
      }
    } catch (e) {
      console.error("Error al parsear JSON:", e);
      atributos = { error: "No se pudo extraer JSON de la respuesta" };
    }

    const resultado = {
      Atributos: atributos,
      Tokens: {
        Entrada: aiResponse.inputTokens,
        Salida: aiResponse.outputTokens,
      },
      ModeloUsado: aiResponse.model,
      Procesado: true,
      Message: "Procesado correctamente",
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