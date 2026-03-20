import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BookOpen, Clock, CheckCircle2 } from "lucide-react";
import type { Session } from "@shared/schema";

const phaseColors: Record<string, string> = {
  Foundations: "bg-blue-500/10 text-blue-700 dark:text-blue-300",
  "Critical Thinking": "bg-amber-500/10 text-amber-700 dark:text-amber-300",
  "Technical Build": "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
  "Launch Prep": "bg-purple-500/10 text-purple-700 dark:text-purple-300",
};

export default function AdminCurriculum() {
  const { data: sessions, isLoading } = useQuery<Session[]>({
    queryKey: ["/api/sessions"],
  });

  // Group sessions by phase
  const grouped = sessions?.reduce<Record<string, Session[]>>((acc, session) => {
    if (!acc[session.phase]) acc[session.phase] = [];
    acc[session.phase].push(session);
    return acc;
  }, {}) || {};

  return (
    <div className="p-6 space-y-6 max-w-4xl">
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold" data-testid="text-curriculum-title">Curriculum</h1>
          <p className="text-sm text-muted-foreground">12-session mentorship program structure.</p>
        </div>
        <Badge variant="secondary">
          <BookOpen className="w-3 h-3 mr-1" />
          {sessions?.length || 0} sessions
        </Badge>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(grouped).map(([phase, phaseSessions]) => (
            <div key={phase}>
              <div className="flex items-center gap-3 mb-3">
                <Badge
                  variant="outline"
                  className={phaseColors[phase] || ""}
                >
                  {phase}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {phaseSessions.length} sessions
                </span>
              </div>
              <Accordion type="multiple" className="space-y-2">
                {phaseSessions.map((session) => (
                  <AccordionItem
                    key={session.id}
                    value={session.id}
                    className="border rounded-md px-4"
                    data-testid={`accordion-session-${session.sessionNumber}`}
                  >
                    <AccordionTrigger className="py-3 hover:no-underline">
                      <div className="flex items-center gap-3 text-left">
                        <span className="flex-shrink-0 w-7 h-7 rounded-md bg-primary/10 flex items-center justify-center text-xs font-bold text-primary">
                          {session.sessionNumber}
                        </span>
                        <div>
                          <p className="font-medium text-sm">{session.title}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <Clock className="w-3 h-3 text-muted-foreground" />
                            <span className="text-xs text-muted-foreground">{session.duration}</span>
                          </div>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent className="pb-4">
                      <div className="pl-10 space-y-3">
                        <p className="text-sm text-muted-foreground">{session.description}</p>
                        <div>
                          <p className="text-xs font-semibold mb-1.5 text-foreground">Activities</p>
                          <div className="space-y-1">
                            {session.activities.split(", ").map((activity, i) => (
                              <div key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <CheckCircle2 className="w-3 h-3 mt-1 text-accent flex-shrink-0" />
                                <span>{activity}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
