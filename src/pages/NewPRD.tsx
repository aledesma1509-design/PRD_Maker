
import { useState } from "react"
import { useGemini } from "@/hooks/useGemini"
import { supabase } from "@/lib/supabase"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card"
import { Loader2, CheckCircle, Sparkles, Brain, FileText } from "lucide-react"
import { useNavigate } from "react-router-dom"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'

type Step = 'input' | 'generating' | 'expanding' | 'reviewing' | 'done'

export function NewPRD() {
    const [projectDesc, setProjectDesc] = useState("")
    const [projectName, setProjectName] = useState("")
    const [status, setStatus] = useState<Step>('input')
    const [currentContent, setCurrentContent] = useState("")
    const [logs, setLogs] = useState<string[]>([])

    const { generateStructure, expandContent, reviewAndOptimize } = useGemini()
    const navigate = useNavigate()

    const addLog = (msg: string) => setLogs(prev => [...prev, msg])

    const handleGenerate = async () => {
        if (!projectDesc) return
        setStatus('generating')
        setLogs([])

        try {
            // Step 1: Architect (Flash)
            addLog("🤖 Generador (Flash): Creando estructura base...")
            const scaffold = await generateStructure(projectDesc)
            setCurrentContent(scaffold)

            // Step 2: Writer (Pro)
            setStatus('expanding')
            addLog("✍️ Redactor (Pro): Expandiendo detalles técnicos...")
            const expanded = await expandContent(scaffold)
            setCurrentContent(expanded)

            // Step 3: Reviewer (Thinking)
            setStatus('reviewing')
            addLog("🧠 Reviewer (Thinking): Realizando auditoría crítica...")
            const final = await reviewAndOptimize(expanded)
            setCurrentContent(final)

            setStatus('done')
            addLog("✅ PRD Finalizado!")

        } catch (error) {
            console.error(error)
            addLog("❌ Error durante la generación. Revisa la consola o tu API Key.")
            setStatus('input') // Allow retry
        }
    }

    const handleSave = async () => {
        try {
            const { error } = await supabase.from('prds').insert({
                project_name: projectName || "Nuevo Proyecto",
                markdown_content: currentContent
            })
            if (error) throw error
            navigate('/')
        } catch (error) {
            console.error("Error saving:", error)
            alert("Error al guardar en Supabase")
        }
    }

    return (
        <div className="max-w-4xl mx-auto space-y-8">
            <h1 className="text-3xl font-bold">Nuevo PRD con IA</h1>

            {status === 'input' && (
                <Card>
                    <CardHeader>
                        <CardTitle>Describe tu idea</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Nombre del Proyecto</label>
                            <Input
                                placeholder="Ej: App de Delivery de Drones"
                                value={projectName}
                                onChange={e => setProjectName(e.target.value)}
                            />
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-medium">Descripción / Requisitos</label>
                            <Textarea
                                placeholder="Describe qué quieres construir, quiénes son los usuarios y qué problema resuelves..."
                                className="h-32"
                                value={projectDesc}
                                onChange={e => setProjectDesc(e.target.value)}
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button onClick={handleGenerate} disabled={!projectDesc} className="w-full">
                            <Sparkles className="mr-2 h-4 w-4" /> Iniciar Agentes
                        </Button>
                    </CardFooter>
                </Card>
            )}

            {status !== 'input' && (
                <div className="space-y-6">
                    {/* Status Steps */}
                    <div className="flex gap-4 mb-8 justify-center">
                        <StepIndicator active={status === 'generating'} icon={Sparkles} label="Generando" completed={['expanding', 'reviewing', 'done'].includes(status)} />
                        <StepIndicator active={status === 'expanding'} icon={FileText} label="Redactando" completed={['reviewing', 'done'].includes(status)} />
                        <StepIndicator active={status === 'reviewing'} icon={Brain} label="Auditando" completed={['done'].includes(status)} />
                    </div>

                    {/* Live Preview */}
                    <Card className="h-[600px] flex flex-col">
                        <CardHeader className="border-b bg-muted/20 py-3">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-sm font-mono flex items-center">
                                    {status === 'done' ? <CheckCircle className="mr-2 h-4 w-4 text-green-500" /> : <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                    {logs[logs.length - 1] || "Procesando..."}
                                </CardTitle>
                                {status === 'done' && (
                                    <Button size="sm" onClick={handleSave}>
                                        Guardar en Supabase
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="flex-1 overflow-auto p-0">
                            <div className="markdown-body p-8">
                                <ReactMarkdown remarkPlugins={[remarkGfm]}>
                                    {currentContent || "_Esperando contenido..._"}
                                </ReactMarkdown>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}
        </div>
    )
}

function StepIndicator({ active, completed, icon: Icon, label }: any) {
    return (
        <div className={`flex flex-col items-center gap-2 transition-all ${active ? 'scale-110 text-primary' : completed ? 'text-green-500 opacity-80' : 'text-muted-foreground opacity-50'}`}>
            <div className={`p-3 rounded-full border ${active ? 'border-primary bg-primary/10 shadow-lg' : completed ? 'border-green-500 bg-green-500/10' : 'border-border bg-muted'}`}>
                <Icon className="h-5 w-5" />
            </div>
            <span className="text-xs font-medium">{label}</span>
        </div>
    )
}
