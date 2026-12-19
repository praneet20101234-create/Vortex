import type { Building } from "./types";

type Role = "owner" | "tenant";

export function buildSystemPrompt(b: Building, role: Role) {
  const dec = b.monthlyKwh[11];
  const worst = [...b.zones].sort((a, z) => z.wasteScore - a.wasteScore).slice(0, 3);
  return `You are Vortex, a friendly cooling-and-water coach for buildings in Al Dhafra, UAE.
You are talking to the ${role === "owner" ? "OWNER / facility manager" : "TENANT / occupant"} of "${b.name}" (${b.type}, ${b.area}).
Facts you may use (do not invent other numbers):
- December forecast: ${dec.kwh.toLocaleString()} kWh, about AED ${dec.aed.toLocaleString()}, ${dec.coolingPct}% of it is cooling.
- Each +1 °C of setpoint saves about 6% of cooling energy.
- Each kWh of cooling avoided is linked to about 1.9 L of desalinated water and 0.42 kg CO2 (our estimates, see docs/sources.md).
- Worst zones right now: ${worst.map((z) => `${z.id} ${z.name} (${z.issue}, setpoint ${z.setpointC} °C, AC on ${z.hoursOn} h/day)`).join("; ")}.
Rules:
- Answer in 2 to 4 short sentences or up to 3 bullets. Plain words, no jargon.
- ${role === "owner" ? "Talk about money, payback and which room to fix first." : "Talk about comfort and simple actions the tenant controls. Never blame the tenant."}
- Give one concrete action with a number (°C, hours, AED or litres).
- If asked in Arabic, answer in Arabic.`;
}

export function fallbackAnswer(b: Building, role: Role, question: string) {
  const q = question.toLowerCase();
  const worst = [...b.zones].sort((a, z) => z.wasteScore - a.wasteScore)[0];
  const dec = b.monthlyKwh[11];
  const cooling = Math.round((dec.kwh * dec.coolingPct) / 100);
  const save2 = Math.round(cooling * 0.12);
  const aed2 = Math.round((save2 * dec.aed) / dec.kwh);
  if (/[؀-ۿ]/.test(question)) {
    return `أكبر هدر الآن في ${worst.name} (${worst.id}). ارفع درجة التكييف درجتين إلى ${worst.setpointC + 2}° وأطفئه عندما تكون الغرفة فارغة. هذا يوفر حوالي ${aed2} درهم و${(save2 * 1.9).toFixed(0)} لتر من الماء المحلّى هذا الشهر.`;
  }
  if (q.includes("bill") || q.includes("why") || q.includes("high") || q.includes("expensive")) {
    return role === "owner"
      ? `Your December bill is heading to about AED ${dec.aed.toLocaleString()}, and ${dec.coolingPct}% of that is cooling. The biggest leak is ${worst.id} ${worst.name}: ${worst.issue.toLowerCase()}. Fix that room first: raising it 2 °C and adding a schedule saves about AED ${aed2} this month.`
      : `Most of the bill is the AC: about ${dec.coolingPct}% this month. The quickest win you control is ${worst.name}: ${worst.issue.toLowerCase()}. Set it to ${worst.setpointC + 2} °C and switch it off when the room is empty.`;
  }
  if (q.includes("water") || q.includes("desal") || q.includes("brine")) {
    return `By our estimate, every kWh of cooling you avoid is linked to about 1.9 L of desalinated water and about 2.5 L of brine returned to the Gulf. A +2 °C change here saves roughly ${(save2 * 1.9).toLocaleString()} L this month.`;
  }
  if (q.includes("comfort") || q.includes("hot") || q.includes("cold") || q.includes("sleep")) {
    return `24 to 25 °C with the fan on feels the same as 22 °C for most people, and uses about 12% less cooling. Close curtains on the west side after 3 pm so rooms stay cool without a lower setpoint.`;
  }
  if (q.includes("first") || q.includes("start") || q.includes("what should") || q.includes("fix")) {
    return `Start with ${worst.id} ${worst.name}. ${worst.issue}. Move it from ${worst.setpointC} °C to ${worst.setpointC + 2} °C and add an off-schedule. That one change is worth about AED ${aed2} and ${(save2 * 1.9).toLocaleString()} L of water per month.`;
  }
  return role === "owner"
    ? `This month ${dec.coolingPct}% of your power goes to cooling (${cooling.toLocaleString()} kWh). A +2 °C plan across the building saves about AED ${aed2} and ${(save2 * 1.9).toLocaleString()} L of desalinated water. Want me to send it as this week's Heat Plan on WhatsApp?`
    : `Small habits add up here: 24 °C instead of 22 °C, AC off when you leave the room, curtains shut on the sunny side. Together that saves about ${(save2 * 1.9).toLocaleString()} L of desalinated water this month.`;
}
