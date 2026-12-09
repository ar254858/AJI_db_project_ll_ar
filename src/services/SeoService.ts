import { StatusCodes } from 'http-status-codes';
import { AppError } from '../exceptions/AppError.js';
import { productManager } from './ProductService.js';

const SINGLE_P_REGEX = /^<p>[^<>]+<\/p>$/i;

export const seoService = {
  async generateSeoDescription(productId: string) {
    const product = await productManager.getProductById(productId);

    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      throw new AppError(StatusCodes.INTERNAL_SERVER_ERROR, 'Brak klucza GROQ_API_KEY.');
    }

    let response: Response;
    const categoryName = product.category && typeof product.category === 'object' && 'name' in product.category ? String((product.category as { name: string }).name) : 'brak';
    try {
      response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${apiKey}`
        },
        body: JSON.stringify({
          model: process.env.GROQ_MODEL || 'openai/gpt-oss-120b',
          messages: [
            {
              role: 'user',
              content: `Wygeneruj opis SEO dla produktu: ${product.name}, cena: ${product.unitPrice} PLN, waga: ${product.unitWeight} kg, kategoria: ${categoryName}. Obecny opis: ${product.description}. Zwróć dokładnie jeden akapit tekstu w tagach <p> i </p>. Nie używaj żadnych innych tagów HTML, szczególnie < i > wewnątrz tekstu!!!`
            }
          ]
        })
      });
    } catch {
      throw new AppError(StatusCodes.BAD_GATEWAY, 'Błąd połączenia z API modelu językowego.');
    }

    if (!response.ok) {
      const errText = await response.text();
      throw new AppError(
        StatusCodes.BAD_GATEWAY,
        `Błąd API modelu (HTTP ${response.status}): ${errText}`
      );
    }

    const data = await response.json();
    const rawText: string = data?.choices?.[0]?.message?.content ?? '';
    const cleanedHtml = rawText.replace(/^```html\s*|```$/gi, '').trim();

    if (!SINGLE_P_REGEX.test(cleanedHtml)) {
      throw new AppError(
        StatusCodes.BAD_GATEWAY,
        'Model zwrócił opis w nieprawidłowym formacie HTML.'
      );
    }

    return {
      productId: product._id,
      seoDescription: cleanedHtml
    };
  }
};