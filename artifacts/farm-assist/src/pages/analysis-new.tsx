import { useState, useRef } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { UploadCloud, Image as ImageIcon, MapPin, X, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { getGetAnalysisHistoryQueryKey, getGetDashboardSummaryQueryKey, Analysis } from "@workspace/api-client-react";
import { Badge } from "@/components/ui/badge";

export default function AnalysisNew() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [city, setCity] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [result, setResult] = useState<Analysis | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      setFile(selectedFile);
      setPreviewUrl(URL.createObjectURL(selectedFile));
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const selectedFile = e.dataTransfer.files[0];
      if (selectedFile.type.startsWith('image/')) {
        setFile(selectedFile);
        setPreviewUrl(URL.createObjectURL(selectedFile));
      } else {
        toast({
          title: "Invalid file type",
          description: "Please upload an image file.",
          variant: "destructive"
        });
      }
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const clearFile = () => {
    setFile(null);
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({ title: "Image required", description: "Please upload a crop image.", variant: "destructive" });
      return;
    }

    setIsUploading(true);
    
    try {
      const token = localStorage.getItem("farmassist_token");
      const formData = new FormData();
      formData.append("image", file);
      if (city) {
        formData.append("city", city);
      }

      const res = await fetch("/api/analysis/upload", {
        method: "POST",
        headers: { 
          Authorization: `Bearer ${token}` 
        },
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to upload image");
      }

      const analysis: Analysis = await res.json();
      setResult(analysis);
      
      // Invalidate relevant queries
      queryClient.invalidateQueries({ queryKey: getGetAnalysisHistoryQueryKey() });
      queryClient.invalidateQueries({ queryKey: getGetDashboardSummaryQueryKey() });
      
      toast({
        title: "Analysis complete",
        description: "Your crop image has been successfully analyzed.",
      });
      
    } catch (err: any) {
      toast({
        title: "Analysis failed",
        description: err.message || "An unexpected error occurred",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">New Analysis</h1>
          <p className="text-muted-foreground mt-1">Upload a photo of a crop to detect diseases and get recommendations.</p>
        </div>
      </div>

      {!result ? (
        <Card className="border-2 border-dashed">
          <CardContent className="pt-6">
            <form onSubmit={handleSubmit} className="space-y-8">
              <div 
                className={`relative rounded-xl flex flex-col items-center justify-center p-12 transition-colors border-2 border-dashed ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:bg-muted/50 hover:border-primary/50'}`}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onClick={() => !file && fileInputRef.current?.click()}
                style={{ cursor: file ? 'default' : 'pointer' }}
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  className="hidden" 
                  accept="image/*" 
                  onChange={handleFileChange} 
                />
                
                {previewUrl ? (
                  <div className="relative w-full max-w-md aspect-video rounded-lg overflow-hidden border shadow-sm">
                    <img src={previewUrl} alt="Preview" className="w-full h-full object-cover" />
                    <button 
                      type="button" 
                      onClick={(e) => { e.stopPropagation(); clearFile(); }}
                      className="absolute top-2 right-2 p-1.5 bg-black/50 hover:bg-black/70 text-white rounded-full transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                ) : (
                  <div className="text-center">
                    <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-4 text-primary">
                      <UploadCloud className="w-8 h-8" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">Click or drag image to upload</h3>
                    <p className="text-sm text-muted-foreground">PNG, JPG or JPEG (max. 10MB)</p>
                  </div>
                )}
              </div>

              <div className="space-y-3 max-w-md mx-auto">
                <Label htmlFor="city" className="text-base">Location (Optional)</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                  <Input 
                    id="city" 
                    placeholder="Enter city name for weather context" 
                    className="pl-10 h-11"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    data-testid="input-city"
                  />
                </div>
                <p className="text-xs text-muted-foreground">Providing location adds weather context to the analysis.</p>
              </div>

              <div className="flex justify-center pt-4">
                <Button 
                  type="submit" 
                  size="lg" 
                  className="w-full max-w-md h-12 text-lg" 
                  disabled={!file || isUploading}
                  data-testid="btn-analyze"
                >
                  {isUploading ? "Analyzing Image..." : "Analyze Crop"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="p-6 bg-primary/10 text-primary border border-primary/20 rounded-xl flex items-start gap-4">
            <CheckCircle2 className="w-8 h-8 shrink-0 mt-0.5" />
            <div>
              <h2 className="text-xl font-bold">Analysis Complete</h2>
              <p className="text-primary/80 mt-1">Our AI has successfully analyzed your crop image.</p>
            </div>
            <Button variant="outline" className="ml-auto bg-background" onClick={() => { setResult(null); clearFile(); }}>
              New Analysis
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="md:col-span-1 overflow-hidden">
              <div className="aspect-square bg-muted">
                <img src={result.imageUrl} alt="Analyzed crop" className="w-full h-full object-cover" />
              </div>
              <CardContent className="p-4">
                <div className="text-sm text-muted-foreground mb-1">Crop Type</div>
                <div className="font-semibold text-lg">{result.cropName}</div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-2xl">{result.diseaseName}</CardTitle>
                    <CardDescription>Disease detected with {result.confidence}% confidence</CardDescription>
                  </div>
                  <Badge 
                    className={
                      result.riskLevel === 'HIGH' ? 'bg-destructive/10 text-destructive border-destructive/20 hover:bg-destructive/20' : 
                      result.riskLevel === 'MEDIUM' ? 'bg-accent/10 text-accent border-accent/20 hover:bg-accent/20' : 
                      'bg-primary/10 text-primary border-primary/20 hover:bg-primary/20'
                    }
                  >
                    {result.riskLevel} RISK
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span className="font-medium">Severity</span>
                    <span className="text-muted-foreground">{result.severity}%</span>
                  </div>
                  <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                    <div 
                      className={`h-full ${result.riskLevel === 'HIGH' ? 'bg-destructive' : result.riskLevel === 'MEDIUM' ? 'bg-accent' : 'bg-primary'}`} 
                      style={{ width: `${result.severity}%` }}
                    />
                  </div>
                </div>

                {result.prediction && (
                  <div>
                    <h3 className="font-semibold mb-2">Prediction</h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">{result.prediction}</p>
                  </div>
                )}

                {result.recommendations && result.recommendations.length > 0 && (
                  <div>
                    <h3 className="font-semibold mb-2">Recommendations</h3>
                    <ul className="list-disc pl-5 space-y-1 text-sm text-muted-foreground">
                      {result.recommendations.map((rec, i) => (
                        <li key={i}>{rec}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                <div className="pt-4 border-t flex justify-end">
                  <Button onClick={() => setLocation(`/analysis/${result.id}`)}>
                    View Full Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}