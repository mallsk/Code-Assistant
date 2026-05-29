import { useGetDashboardSummary, useGetDiseaseAlerts } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AlertTriangle, TrendingUp, Activity, FileText, ChevronRight } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from "recharts";
import { format } from "date-fns";
import { Badge } from "@/components/ui/badge";
import { Button } from "react-day-picker";

export default function Dashboard() {
  const { data: summary, isLoading: loadingSummary } = useGetDashboardSummary();
  const { data: alerts, isLoading: loadingAlerts } = useGetDiseaseAlerts();

  if (loadingSummary || loadingAlerts) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => <Skeleton key={i} className="h-32 rounded-xl" />)}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Skeleton className="h-96 rounded-xl" />
          <Skeleton className="h-96 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!summary) return null;

  const pieData = [
    { name: "High Risk", value: summary.highRiskCount, color: "hsl(var(--destructive))" },
    { name: "Medium Risk", value: summary.mediumRiskCount, color: "hsl(var(--accent))" },
    { name: "Low Risk", value: summary.lowRiskCount, color: "hsl(var(--primary))" },
  ].filter(d => d.value > 0);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight text-foreground" data-testid="dashboard-title">Dashboard</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Total Analyses</CardTitle>
            <FileText className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-total">{summary.totalAnalyses}</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">High Risk Alerts</CardTitle>
            <AlertTriangle className="w-4 h-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-destructive" data-testid="stat-high-risk">{summary.highRiskCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Medium Risk</CardTitle>
            <Activity className="w-4 h-4 text-accent" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-accent" data-testid="stat-medium-risk">{summary.mediumRiskCount}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">Avg Severity</CardTitle>
            <TrendingUp className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold" data-testid="stat-avg-severity">{summary.avgSeverity?.toFixed(1) || 0}%</div>
          </CardContent>
        </Card>
      </div>

      {alerts && alerts.length > 0 && (
        <Card className="border-destructive/50 bg-destructive/5">
          <CardHeader>
            <CardTitle className="text-destructive flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" /> Active High-Risk Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {alerts.map(alert => (
                <div key={alert.id} className="flex items-center justify-between p-4 bg-background border rounded-lg" data-testid={`alert-${alert.id}`}>
                  <div>
                    <div className="font-semibold text-foreground">{alert.cropName} - {alert.diseaseName}</div>
                    <div className="text-sm text-muted-foreground">Severity: {alert.severity}%</div>
                  </div>
                  <Link href={`/analysis/${alert.id}`} className="text-sm text-primary font-medium hover:underline flex items-center">
                    View <ChevronRight className="w-4 h-4 ml-1" />
                  </Link>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Activity Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full" data-testid="chart-monthly">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={summary.monthlyAnalyses}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                  <XAxis dataKey="month" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    itemStyle={{ color: 'hsl(var(--foreground))' }}
                  />
                  <Line type="monotone" dataKey="count" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: "hsl(var(--primary))" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px] w-full" data-testid="chart-risk">
              {pieData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">No data available</div>
              )}
            </div>
            <div className="flex justify-center gap-6 mt-4">
              {pieData.map(d => (
                <div key={d.name} className="flex items-center gap-2 text-sm">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: d.color }}></div>
                  <span>{d.name} ({d.value})</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Recent Analyses</CardTitle>
            <Link href="/analysis/history" className="text-sm text-primary font-medium hover:underline flex items-center">
              View All
            </Link>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b text-muted-foreground">
                    <th className="text-left font-medium pb-3 pl-2">Date</th>
                    <th className="text-left font-medium pb-3">Crop</th>
                    <th className="text-left font-medium pb-3">Disease</th>
                    <th className="text-left font-medium pb-3">Risk Level</th>
                    <th className="text-right font-medium pb-3 pr-2">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {summary.recentAnalyses.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="text-center py-8 text-muted-foreground">
                        No analyses found. <Link href="/analysis/new" className="text-primary hover:underline">Create your first analysis.</Link>
                      </td>
                    </tr>
                  ) : (
                    summary.recentAnalyses.map(analysis => (
                      <tr key={analysis.id} className="border-b last:border-0 hover:bg-muted/50 transition-colors" data-testid={`recent-analysis-${analysis.id}`}>
                        <td className="py-4 pl-2 text-muted-foreground">{format(new Date(analysis.createdAt), "MMM d, yyyy")}</td>
                        <td className="py-4 font-medium">{analysis.cropName}</td>
                        <td className="py-4">{analysis.diseaseName}</td>
                        <td className="py-4">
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
                        <td className="py-4 pr-2 text-right">
                          <Link href={`/analysis/${analysis.id}`}>
                            <Button variant="ghost" size="sm">View</Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}