
import { GoogleGenerativeAI } from "@google/generative-ai"

const apiKey = import.meta.env.VITE_GEMINI_API_KEY
const genAI = new GoogleGenerativeAI(apiKey || '')

export const useGemini = () => {
    // 1. GENERADOR (Flash)
    const generateStructure = async (projectDescription: string) => {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" })
        const prompt = `
        Actúa como un Senior Product Manager.
        Crea la estructura básica (Scaffold) de un PRD para el siguiente proyecto:
        "${projectDescription}"
        
        La estructura debe incluir headings markdown (##) para:
        1. Contexto del Proyecto
        2. Problema a Resolver
        3. Objetivos Principales
        4. User Personas
        5. User Stories principales
        6. Requisitos Técnicos
        
        Responde SOLO con el markdown.
        `
        const result = await model.generateContent(prompt)
        return result.response.text()
    }

    // 2. REDACTOR (Pro)
    const expandContent = async (scaffold: string) => {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-pro-exp-02-05" }) // Or latest Pro
        const prompt = `
        Actúa como un Technical Writer experto.
        Toma el siguiente scaffold de PRD y expande cada sección con detalles profesionales, ejemplos concretos y criterios de aceptación.
        Usa un tono formal pero claro.
        
        Scaffold actual:
        ${scaffold}
        
        Responde con el PRD completo y enriquecido en Markdown.
        `
        const result = await model.generateContent(prompt)
        return result.response.text()
    }

    // 3. REVIEWER (Thinking - Simulado con Prompt de Auditoria rigurosa en Pro si Thinking no está disponible directo en SDK cliente fácilmente, pero intentaremos Flash Thinking si disponible, o Pro con instrucciones de Chain of Thought)
    // Nota: Usaremos Gemini 2.0 Flash Thinking si está disponible o Pro con prompt de razonamiento.
    const reviewAndOptimize = async (fullPrd: string) => {
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash-thinking-exp-01-21" })
        const prompt = `
        Actúa como un VP of Engineering exigente (Deep Thinker).
        Analiza críticamente el siguiente PRD buscando:
        - Ambiguigedades
        - Riesgos técnicos no detectados
        - Falta de métricas de éxito (KPIs)
        
        Si encuentras problemas, CORRIGELOS y reescribelos directamente en el documento.
        Añade una sección final llamada "## Análisis Crítico de IA" con tus observaciones sobre riesgos.
        
        PRD a analizar:
        ${fullPrd}
        
        Devuelve el PRD FINAL optimizado.
        `
        const result = await model.generateContent(prompt)
        return result.response.text()
    }

    return { generateStructure, expandContent, reviewAndOptimize }
}
