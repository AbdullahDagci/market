import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';
import { Badge } from '../../../components/ui/badge';
import { DAY_OF_WEEK_LABELS } from '../types/deliverySchedule';
import type { DayOfWeek, ScheduleListDto } from '../types/deliverySchedule';

const ORDERED_DAYS: DayOfWeek[] = [1, 2, 3, 4, 5, 6, 0]; // Pazartesi -> Pazar

interface ScheduleCalendarViewProps {
  schedules: ScheduleListDto[];
  onCellClick?: (storeId: string, dayOfWeek: DayOfWeek) => void;
}

export function ScheduleCalendarView({ schedules, onCellClick }: ScheduleCalendarViewProps) {
  // Mağaza isimlerine göre grupla
  const storeMap = new Map<string, Map<DayOfWeek, ScheduleListDto[]>>();

  schedules.forEach((s) => {
    if (!storeMap.has(s.storeName)) {
      storeMap.set(s.storeName, new Map());
    }
    const dayMap = storeMap.get(s.storeName)!;
    if (!dayMap.has(s.dayOfWeek)) {
      dayMap.set(s.dayOfWeek, []);
    }
    dayMap.get(s.dayOfWeek)!.push(s);
  });

  const storeNames = Array.from(storeMap.keys()).sort();

  if (storeNames.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Haftalik Teslimat Takvimi</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">Henuz teslimat takvimi bulunmuyor.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Haftalik Teslimat Takvimi</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b bg-muted/50">
              <th className="px-3 py-2 text-left font-medium min-w-[160px]">Magaza</th>
              {ORDERED_DAYS.map((day) => (
                <th key={day} className="px-3 py-2 text-center font-medium min-w-[110px]">
                  {DAY_OF_WEEK_LABELS[day]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {storeNames.map((storeName) => {
              const dayMap = storeMap.get(storeName)!;
              return (
                <tr key={storeName} className="border-b last:border-b-0 hover:bg-muted/30">
                  <td className="px-3 py-2 font-medium">{storeName}</td>
                  {ORDERED_DAYS.map((day) => {
                    const daySchedules = dayMap.get(day) ?? [];
                    return (
                      <td
                        key={day}
                        className="px-3 py-2 text-center cursor-pointer"
                        onClick={() => {
                          if (onCellClick && daySchedules.length > 0) {
                            // storeName'den storeId'yi bul
                            const schedule = daySchedules[0];
                            const storeSchedule = schedules.find((s) => s.storeName === storeName);
                            if (storeSchedule) {
                              onCellClick(storeSchedule.id, day);
                            }
                          }
                        }}
                      >
                        {daySchedules.length === 0 ? (
                          <span className="text-muted-foreground">-</span>
                        ) : (
                          <div className="space-y-1">
                            {daySchedules.map((s) => (
                              <div key={s.id}>
                                {s.isActive ? (
                                  <Badge className="bg-green-100 text-green-700 text-xs">
                                    {s.deliveryTime}
                                  </Badge>
                                ) : (
                                  <Badge className="bg-gray-100 text-gray-500 text-xs line-through">
                                    {s.deliveryTime}
                                  </Badge>
                                )}
                                {s.exceptionCount > 0 && (
                                  <Badge className="ml-1 bg-red-100 text-red-700 text-xs">
                                    {s.exceptionCount}
                                  </Badge>
                                )}
                                <div className="text-xs text-muted-foreground mt-0.5">
                                  Son siparis: {s.cutoffTime}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}
