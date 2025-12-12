
import CryptoJS from 'crypto-js';

const API_BASE_URL = '/api';
const PASSPHRASE = '2kEpQRirFP9Gc7twciq45pItoMMRrFvJNMeLZT5avjfd49KvwN';

// Credentials - In a real app these should be env vars, but using provided defaults for now
const USER = 'USERWS';
const PASS = 'Athenea2022*';

export interface MiddlewareResponse {
    success: boolean;
    data?: any;
    error?: string;
}

// Encryption Helper
const encryptPayload = (payload: any): string => {
    const jsonString = JSON.stringify(payload);

    // Key generation matching C# SHA256 hash of passphrase
    const key = CryptoJS.SHA256(PASSPHRASE);

    // IV is 16 bytes of zeros (though ECB ignores IV usually, we stay consistent)
    // CryptoJS doesn't use IV for ECB, but we provide it if we switched modes.
    // For ECB in CryptoJS:
    const encrypted = CryptoJS.AES.encrypt(CryptoJS.enc.Utf8.parse(jsonString), key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    });

    return encrypted.toString(); // Base64 string by default
};

// Decryption Helper (if needed later, though user said response isn't encrypted for this part)
// Keeping it for query responses if they ARE encrypted
const decryptResponse = (encryptedBase64: string): any => {
    const key = CryptoJS.SHA256(PASSPHRASE);

    const decrypted = CryptoJS.AES.decrypt(encryptedBase64, key, {
        mode: CryptoJS.mode.ECB,
        padding: CryptoJS.pad.Pkcs7
    });

    const decryptedString = decrypted.toString(CryptoJS.enc.Utf8);
    return JSON.parse(decryptedString);
};

let authToken: string | null = null;

export const middlewareApi = {
    login: async (): Promise<boolean> => {
        try {
            const response = await fetch(`${API_BASE_URL}/Auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ usuario: USER, contrasena: PASS })
            });

            if (!response.ok) {
                const errorText = await response.text();
                throw new Error(`Login failed: ${response.status} ${response.statusText} - ${errorText}`);
            }

            const data = await response.json();
            if (data.valido && data.token) {
                authToken = data.token;
                return true;
            }
            throw new Error(`Login invalid: ${JSON.stringify(data)}`);

        } catch (error) {
            console.error('Login Error:', error);
            // Re-throw to show in UI
            throw error;
        }
    },

    searchInforme: async (idSolicitud: string, year: number): Promise<MiddlewareResponse> => {
        if (!authToken) {
            try {
                await middlewareApi.login();
            } catch (error) {
                return { success: false, error: error instanceof Error ? error.message : String(error) };
            }
        }

        const payload = {
            ProcedureName: 'PATOLOGIA.SSP_GETCABSOLICITUDBYIDREPORTE',
            Parameters: [
                { Name: '@INIDSOLICITUD', Value: idSolicitud, IsOutput: false },
                { Name: '@INANO', Value: year.toString(), IsOutput: false }
            ]
        };

        const encryptedPayload = encryptPayload(payload);

        try {
            // "execute" usually implies returning a dataset (Query), whereas "executesp" is NonQuery.
            // User said "Al presionar el boton buscar ... con los parametros ... el resultado es algo asi: [ { ... } ]"
            // This implies a Query.
            // User documentation says "/api/Procedure/execute" returns encrypted string.
            // But user specific note says "lo que retorna no regresa encryptado".
            // I will TRY to parse as JSON first. If it fails, I will try to decrypt.

            const response = await fetch(`${API_BASE_URL}/Procedure/execute`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`
                },
                body: JSON.stringify(encryptedPayload) // The body is the encrypted string, JSON encoded? 
                // Docs say: Body is "string_largo..." 
                // Actually, usually it's just the string in quotes or distinct raw body.
                // C# example usually sends content-type json, so likely JSON.stringify("cyphertext")
            });


            if (!response.ok) {
                // Token might differ or expired, simplify retry logic could go here
                return { success: false, error: `API Error: ${response.statusText}` };
            }

            const responseText = await response.text();

            // Try to parse directly (User note: "no regresa encryptado")
            try {
                const directJson = JSON.parse(responseText);
                // If it looks like the list we expect
                if (Array.isArray(directJson)) {
                    return { success: true, data: directJson };
                }
                // If it's a string, it might be the encrypted string inside a JSON string?
                // Or if responseText is just "cypherbase64"
            } catch (e) {
                // Not simple JSON
            }

            // If we are here, maybe it IS encrypted as per general docs
            try {
                // The response body usually is "cyphertext" (with quotes if json string)
                // Remove quotes if present
                const cleanText = responseText.replace(/^"|"$/g, '');
                const decrypted = decryptResponse(cleanText);
                return { success: true, data: decrypted };
            } catch (e) {
                console.error("Decryption failed", e);
                // Last ditch: maybe it was JSON but defined weirdly?
                // Let's assume the user note is correct and maybe I missed something about the structure
                // But for now, returning error if both fail.
                return { success: false, error: "Failed to parse response" };
            }

        } catch (error) {
            console.error('Search Error:', error);
            return { success: false, error: String(error) };
        }
    }
};
