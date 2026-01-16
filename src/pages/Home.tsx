
import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Link } from "react-router-dom"
import { Plus, FileText, Calendar } from "lucide-react"

interface PRD {
    id: string
    project_name: string
    created_at: string
}

export function Home() {
    const [prds, setPrds] = useState<PRD[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        async function fetchPrds() {
            try {
                const { data, error } = await supabase
                    .from('prds')
                    .select('id, project_name, created_at')
                    .order('created_at', { ascending: false })

                if (error) throw error
                setPrds(data || [])
            } catch (error) {
                console.error("Error fetching PRDs:", error)
            } finally {
                setLoading(false)
            }
        }

        fetchPrds()
    }, [])

    return (
        <div className="space-y-8">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Your PRDs</h1>
                    <p className="text-muted-foreground mt-2">Manage and view your generated Product Requirements Documents.</p>
                </div>
                <Button asChild>
                    <Link to="/new">
                        <Plus className="mr-2 h-4 w-4" /> Create New
                    </Link>
                </Button>
            </div>

            {loading ? (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {[1, 2, 3].map(i => (
                        <div key={i} className="h-32 rounded-xl bg-muted/50 animate-pulse" />
                    ))}
                </div>
            ) : prds.length === 0 ? (
                <Card className="border-dashed">
                    <CardContent className="flex flex-col items-center justify-center p-12 text-center text-muted-foreground">
                        <FileText className="h-12 w-12 mb-4 opacity-20" />
                        <h3 className="text-lg font-medium">No PRDs yet</h3>
                        <p className="mb-4">Generate your first PRD using the AI assistant.</p>
                        <Button variant="outline" asChild>
                            <Link to="/new">Get Started</Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {prds.map((prd) => (
                        <Link key={prd.id} to={`/prd/${prd.id}`}>
                            <Card className="hover:bg-accent/50 transition-colors cursor-pointer h-full border-border/40">
                                <CardHeader>
                                    <CardTitle className="line-clamp-1">{prd.project_name}</CardTitle>
                                    <CardDescription className="flex items-center mt-2 text-xs">
                                        <Calendar className="mr-2 h-3 w-3" />
                                        {new Date(prd.created_at).toLocaleDateString()}
                                    </CardDescription>
                                </CardHeader>
                            </Card>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    )
}
