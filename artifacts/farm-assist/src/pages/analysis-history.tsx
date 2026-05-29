import { useState } from "react";
import { Link } from "wouter";
import { useGetAnalysisHistory } from "@workspace/api-client-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, ChevronRight, PlusCircle, Calendar, AlertTriangle } from "lucide-react";
import { format } from "date-fns";

export default function AnalysisHistory() {
  const [page, setPage] = useState(1);
  const limit = 10;
  
  const { data, isLoading } = useGetAnalysisHistory({ page, limit });

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Analysis History</h1>
          <p className="text-muted-foreground mt-1">Review past crop analyses and track disease trends over time.</p>
        </div>
        <Link href="/analysis/new">
          <Button className="gap-2" data-testid="btn-new-analysis">
            <PlusCircle className="w-4 h-4" />
            New Analysis
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="divide-y">
              {[1,2,3,4,5].map(i => (
                <div key={i} className="p-4 flex items-center justify-between">
                  <div className="space-y-2">
                    <Skeleton className="h-5 w-40" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                  <Skeleton className="h-8 w-24" />
                </div>
              ))}
            </div>
          ) : !data || data.analyses.length === 0 ? (
            <div className="p-12 text-center flex flex-col items-center justify-center">
              <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                <AlertTriangle className="w-8 h-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-1">No analyses found</h3>
              <p className="text-muted-foreground mb-6">You haven't analyzed any crops yet.</p>
              <Link href="/analysis/new">
                <Button>Create Your First Analysis</Button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/30">
                    <th className="text-left font-medium p-4 text-muted-foreground">Date</th>
                    <th className="text-left font-medium p-4 text-muted-foreground">Crop</th>
                    <th className="text-left font-medium p-4 text-muted-foreground">Disease Detected</th>
                    <th className="text-left font-medium p-4 text-muted-foreground">Severity</th>
                    <th className="text-left font-medium p-4 text-muted-foreground">Risk Level</th>
                    <th className="text-right font-medium p-4 text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {data.analyses.map((analysis) => (
                    <tr key={analysis.id} className="hover:bg-muted/30 transition-colors group" data-testid={`history-row-${analysis.id}`}>
                      <td className="p-4">
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Calendar className="w-4 h-4" />
                          {format(new Date(analysis.createdAt), "MMM d, yyyy")}
                        </div>
                      </td>
                      <td className="p-4 font-medium text-foreground">{analysis.cropName}</td>
                      <td className="p-4 text-foreground">{analysis.diseaseName}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                            <div 
                              className={`h-full ${analysis.riskLevel === 'HIGH' ? 'bg-destructive' : analysis.riskLevel === 'MEDIUM' ? 'bg-accent' : 'bg-primary'}`} 
                              style={{ width: `${analysis.severity}%` }}
                            />
                          </div>
                          <span className="text-xs font-medium">{analysis.severity}%</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <Badge 
                          variant="outline" 
                          className={
                            analysis.riskLevel === 'HIGH' ? 'bg-destructive/10 text-destructive border-destructive/20' : 
                            analysis.riskLevel === 'MEDIUM' ? 'bg-accent/10 text-accent border-accent/20' : 
                            'bg-primary/10 text-primary border-primary/20'
                          }
                        >
                          {analysis.riskLevel}
                        </Badge>
                      </td>
                      <td className="p-4 text-right">
                        <Link href={`/analysis/${analysis.id}`}>
                          <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                            View Details
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          
          {data && data.total > limit && (
            <div className="p-4 border-t flex items-center justify-between text-sm">
              <div className="text-muted-foreground">
                Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, data.total)} of {data.total}
              </div>
              <div className="flex items-center gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  disabled={page === 1} 
                  onClick={() => setPage(p => p - 1)}
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Prev
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  disabled={page * limit >= data.total} 
                  onClick={() => setPage(p => p + 1)}
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}