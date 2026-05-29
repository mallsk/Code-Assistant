import { useRoute } from "wouter";
import { useGetAnalysis } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { ChevronLeft, Calendar, CloudRain, Wind, Droplets, ThermometerSun } from "lucide-react";
import { format } from "date-fns";

export default function AnalysisDetail() {
  const [, params] = useRoute("/analysis/:id");
  const id = params?.id ? parseInt(params.id, 10) : 0;
  
  const { data: analysis, isLoading } = useGetAnalysis(id, { query: { enabled: !!id } });

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Skeleton className="h-[400px]" />
          <Skeleton className="h-[400px] md:col-span-2" />
        </div>
      </div>
    );
  }

  if (!analysis) {
    return <div>Analysis not found.</div>;
  }

  return (
    <div className="space-y-6 pb-12 max-w-5xl mx-auto">
      <div className="flex items-center gap-4">
        <Link href="/analysis/history" className="p-2 hover:bg-muted rounded-full transition-colors">
          <ChevronLeft className="w-5 h-5" />
        </Link>
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold tracking-tight">{analysis.cropName} Analysis</h1>
            <Badge 
              variant="outline" 
              className={
                analysis.riskLevel === 'HIGH' ? 'bg-destructive/10 text-destructive border-destructive/20' : 
                analysis.riskLevel === 'MEDIUM' ? 'bg-accent/10 text-accent border-accent/20' : 
                'bg-primary/10 text-primary border-primary/20'
              }
            >
              {analysis.riskLevel} RISK
            </Badge>
          </div>
          <div className="flex items-center gap-2 text-muted-foreground mt-2 text-sm">
            <Calendar className="w-4 h-4" />
            {format(new Date(analysis.createdAt), "MMMM d, yyyy 'at' h:mm a")}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card className="overflow-hidden">
            <div className="aspect-square bg-muted">
              <img src={analysis.imageUrl} alt={analysis.cropName} className="w-full h-full object-cover" />
            </div>
          </Card>

          {analysis.weatherData && (
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <CloudRain className="w-5 h-5 text-primary" />
                  Conditions at scan
                </CardTitle>
                <CardDescription>{analysis.weatherData.city}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><ThermometerSun className="w-3 h-3"/> Temp</span>
                    <span className="font-medium">{analysis.weatherData.temperature}°C</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Droplets className="w-3 h-3"/> Humidity</span>
                    <span className="font-medium">{analysis.weatherData.humidity}%</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><CloudRain className="w-3 h-3"/> Rainfall</span>
                    <span className="font-medium">{analysis.weatherData.rainfall}mm</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-muted-foreground flex items-center gap-1"><Wind className="w-3 h-3"/> Wind</span>
                    <span className="font-medium">{analysis.weatherData.windSpeed}km/h</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader className="border-b bg-muted/20">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-2xl text-foreground">{analysis.diseaseName}</CardTitle>
                  <CardDescription className="mt-1">Detected with {analysis.confidence}% confidence</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent className="pt-6 space-y-8">
              
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium text-foreground">Disease Severity</span>
                  <span className="text-muted-foreground">{analysis.severity}%</span>
                </div>
                <div className="h-3 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${analysis.riskLevel === 'HIGH' ? 'bg-destructive' : analysis.riskLevel === 'MEDIUM' ? 'bg-accent' : 'bg-primary'}`} 
                    style={{ width: `${analysis.severity}%` }}
                  />
                </div>
              </div>

              {analysis.prediction && (
                <div>
                  <h3 className="text-lg font-semibold mb-2">Analysis & Prediction</h3>
                  <p className="text-muted-foreground leading-relaxed">{analysis.prediction}</p>
                </div>
              )}

              {analysis.symptoms && analysis.symptoms.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Identified Symptoms</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysis.symptoms.map((symptom, i) => (
                      <Badge key={i} variant="secondary" className="bg-secondary text-secondary-foreground font-normal px-3 py-1 text-sm">{symptom}</Badge>
                    ))}
                  </div>
                </div>
              )}

              {analysis.causes && analysis.causes.length > 0 && (
                <div>
                  <h3 className="text-lg font-semibold mb-3">Common Causes</h3>
                  <ul className="list-disc pl-5 space-y-2 text-muted-foreground">
                    {analysis.causes.map((cause, i) => (
                      <li key={i}>{cause}</li>
                    ))}
                  </ul>
                </div>
              )}

              {analysis.recommendations && analysis.recommendations.length > 0 && (
                <div className="bg-primary/5 border border-primary/20 rounded-xl p-5">
                  <h3 className="text-lg font-semibold mb-3 text-primary">Treatment Recommendations</h3>
                  <ul className="list-disc pl-5 space-y-2 text-primary/80">
                    {analysis.recommendations.map((rec, i) => (
                      <li key={i}>{rec}</li>
                    ))}
                  </ul>
                </div>
              )}

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}