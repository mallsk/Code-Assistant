import { useState } from "react";
import { useGetCurrentWeather, useGetWeatherForecast } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, MapPin, Wind, Droplets, ThermometerSun, CloudRain } from "lucide-react";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from "recharts";
import { format, parseISO } from "date-fns";

export default function Weather() {
  const [searchInput, setSearchInput] = useState("");
  const [city, setCity] = useState("San Francisco"); // Default city
  
  const { data: current, isLoading: loadingCurrent, error: errorCurrent } = useGetCurrentWeather({ city });
  const { data: forecast, isLoading: loadingForecast } = useGetWeatherForecast({ city });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      setCity(searchInput.trim());
    }
  };

  const formatDayName = (dateStr: string) => {
    try {
      return format(parseISO(dateStr), "EEE");
    } catch {
      return dateStr;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Weather Forecast</h1>
          <p className="text-muted-foreground mt-1">Micro-climate tracking for agricultural planning.</p>
        </div>
        
        <form onSubmit={handleSearch} className="flex max-w-md w-full gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input 
              placeholder="Search city..." 
              className="pl-9"
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              data-testid="input-weather-search"
            />
          </div>
          <Button type="submit" data-testid="btn-weather-search">Search</Button>
        </form>
      </div>

      {(loadingCurrent || loadingForecast) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Skeleton className="h-[300px] lg:col-span-1" />
          <Skeleton className="h-[300px] lg:col-span-2" />
        </div>
      )}

      {errorCurrent && !loadingCurrent && (
        <div className="p-8 text-center bg-destructive/5 border border-destructive/20 rounded-xl text-destructive">
          Could not fetch weather data for "{city}". Please check the spelling and try again.
        </div>
      )}

      {current && !loadingCurrent && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="bg-primary text-primary-foreground border-none shadow-md overflow-hidden relative">
            <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
              <ThermometerSun className="w-48 h-48" />
            </div>
            <CardHeader className="relative z-10 pb-0">
              <div className="flex items-center gap-2 text-primary-foreground/80 font-medium">
                <MapPin className="w-4 h-4" />
                {current.city}, {current.country}
              </div>
            </CardHeader>
            <CardContent className="relative z-10 pt-6">
              <div className="flex items-end gap-4 mb-8">
                <div className="text-6xl font-bold tracking-tighter" data-testid="weather-temp">{Math.round(current.temperature)}°</div>
                <div className="text-xl text-primary-foreground/80 pb-1 mb-1 capitalize">{current.description}</div>
              </div>
              
              <div className="grid grid-cols-2 gap-y-4 gap-x-2 border-t border-primary-foreground/20 pt-4">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-primary-foreground/60 uppercase tracking-wider">Feels Like</span>
                  <span className="font-medium text-lg">{Math.round(current.feelsLike)}°C</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-primary-foreground/60 uppercase tracking-wider">Humidity</span>
                  <span className="font-medium text-lg flex items-center gap-1"><Droplets className="w-4 h-4"/> {current.humidity}%</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-primary-foreground/60 uppercase tracking-wider">Wind</span>
                  <span className="font-medium text-lg flex items-center gap-1"><Wind className="w-4 h-4"/> {current.windSpeed} km/h</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-primary-foreground/60 uppercase tracking-wider">Rainfall</span>
                  <span className="font-medium text-lg flex items-center gap-1"><CloudRain className="w-4 h-4"/> {current.rainfall} mm</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {forecast && (
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>7-Day Temperature Trend</CardTitle>
                <CardDescription>Daily high and low temperatures</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-[250px] w-full mt-2" data-testid="chart-weather-trend">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={forecast.forecast} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorTempMax" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="hsl(var(--accent))" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="hsl(var(--accent))" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="hsl(var(--border))" />
                      <XAxis dataKey="date" tickFormatter={formatDayName} stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                      <RechartsTooltip 
                        labelFormatter={(label) => {
                          try { return format(parseISO(label), "EEEE, MMM d"); } catch { return label; }
                        }}
                        contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                      />
                      <Area type="monotone" dataKey="tempMax" name="High" stroke="hsl(var(--accent))" strokeWidth={3} fillOpacity={1} fill="url(#colorTempMax)" />
                      <Area type="monotone" dataKey="tempMin" name="Low" stroke="hsl(var(--primary))" strokeWidth={3} fillOpacity={0} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {forecast && (
        <Card>
          <CardHeader>
            <CardTitle>Forecast Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <div className="flex gap-4 min-w-max pb-4">
                {forecast.forecast.map((day, i) => (
                  <div key={i} className="flex-1 min-w-[120px] p-4 rounded-xl border bg-card hover:bg-muted/30 transition-colors text-center">
                    <div className="text-sm font-medium text-muted-foreground mb-2">
                      {formatDayName(day.date)}
                    </div>
                    <img src={`https://openweathermap.org/img/wn/${day.icon}@2x.png`} alt={day.description} className="w-12 h-12 mx-auto drop-shadow-sm" />
                    <div className="font-bold text-lg mt-2">{Math.round(day.tempMax)}° <span className="text-muted-foreground text-sm font-normal">{Math.round(day.tempMin)}°</span></div>
                    
                    <div className="mt-4 pt-4 border-t space-y-2 text-xs text-muted-foreground text-left">
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-1"><Droplets className="w-3 h-3"/> Hum</span>
                        <span className="font-medium text-foreground">{day.humidity}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="flex items-center gap-1"><CloudRain className="w-3 h-3"/> Rain</span>
                        <span className="font-medium text-foreground">{day.rainfall}mm</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}