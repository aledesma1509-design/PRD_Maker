
import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { supabase } from "@/lib/supabase"
import ReactMarkdown from 'react-markdown'
import remarkGfm from 'remark-gfm'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { ArrowLeft, Calendar, Download } from "lucide-react"

interface PRD {
    id: string
    project_name: string
    markdown_content: string
    created_at: string
}

export function PRDDetail() {
    const { id } = useParams()
    const [prd, setPrd] = useState<PRD | null>(null)
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchPrd() {
            if (!id) return
            try {
                const { data, error } = await supabase
                    .from('prds')
                    .select('*')
                    .eq('id', id)
                    .single()

                if (error) throw error
                setPrd(data)
            } catch (error) {
                console.error("Error fetching PRD:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchPrd()
    }, [id])

    if (loading) return <div className="animate-pulse h-96 bg-muted rounded-xl" />

    if (!prd) return (
        <div className="flex flex-col items-center justify-center h-[50vh] space-y-4">
            <h2 className="text-xl font-bold">PRD Not Found</h2>
            <Button asChild><Link to="/">Go Back</Link></Button>
        </div>
    )

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button variant="ghost" size="icon" asChild>
                        <Link to="/"><ArrowLeft className="h-4 w-4" /></Link>
                    </Button>
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight">{prd.project_name}</h1>
                        <p className="text-xs text-muted-foreground flex items-center mt-1">
                            <Calendar className="mr-1 h-3 w-3" />
                            Generated on {new Date(prd.created_at).toLocaleDateString()}
                        </p>
                    </div>
                </div>
                <Button variant="outline" onClick={() => {
                    const blob = new Blob([prd.markdown_content], { type: 'text/markdown' })
                    const url = URL.createObjectURL(blob)
                    const a = document.createElement('a')
                    a.href = url
                    a.download = `${prd.project_name.replace(/\s+/g, '_')}_PRD.md`
                    a.click()
                }}>
                    <Download className="mr-2 h-4 w-4" /> Export Markdown
                </Button>
            </div>

            <Card className="border-none shadow-none bg-transparent">
                <CardContent className="prose prose-invert max-w-none p-0">
                    <div className="markdown-body p-6 rounded-lg bg-card border border-border/50 shadow-sm">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                            {prd.markdown_content}
                        </ReactMarkdown>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
