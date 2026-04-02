import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";

function getClient() {
  if (!process.env.OPENAI_API_KEY) throw new Error("OPENAI_API_KEY not set");
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: "https://api.deepseek.com/v1" });
}

export async function POST(req: NextRequest) {
  try {
    const { loanAmount, interestRate, term, downPayment, loanType, extraPayments, propertyTax, insurance } = await req.json();

    // Calculate monthly payment
    const principal = Number(loanAmount) - Number(downPayment || 0);
    const monthlyRate = Number(interestRate) / 100 / 12;
    const numPayments = Number(term) * 12;

    let monthlyPayment = 0;
    if (monthlyRate > 0 && principal > 0 && numPayments > 0) {
      monthlyPayment = principal * (monthlyRate * Math.pow(1 + monthlyRate, numPayments)) / (Math.pow(1 + monthlyRate, numPayments) - 1);
    } else if (principal > 0 && numPayments > 0) {
      monthlyPayment = principal / numPayments;
    }

    const totalPaid = monthlyPayment * numPayments;
    const totalInterest = totalPaid - principal;
    const monthlyPropertyTax = Number(propertyTax || 0);
    const monthlyInsurance = Number(insurance || 0);
    const totalMonthly = monthlyPayment + monthlyPropertyTax + monthlyInsurance;

    // Generate amortization schedule (yearly summary)
    let balance = principal;
    const yearlySchedule: { year: number; payment: number; principal: number; interest: number; balance: number }[] = [];
    for (let year = 1; year <= Number(term); year++) {
      let yearPayment = 0, yearPrincipal = 0, yearInterest = 0;
      for (let month = 1; month <= 12; month++) {
        if (balance <= 0) break;
        const interestPayment = balance * monthlyRate;
        const principalPayment = Math.min(monthlyPayment - interestPayment, balance);
        yearPayment += monthlyPayment;
        yearInterest += interestPayment;
        yearPrincipal += principalPayment;
        balance = Math.max(0, balance - principalPayment);
      }
      yearlySchedule.push({ year, payment: Math.round(yearPayment), principal: Math.round(yearPrincipal), interest: Math.round(yearInterest), balance: Math.round(balance) });
    }

    const prompt = `You are a mortgage and loan analyst. Generate a comprehensive loan comparison and amortization analysis based on the following inputs:

**Loan Amount:** $${loanAmount}
**Down Payment:** $${downPayment || 0}
**Interest Rate:** ${interestRate}%
**Loan Term:** ${term} years
**Loan Type:** ${loanType || "Not specified"}
**Extra Monthly Payments:** $${extraPayments || 0}
**Monthly Property Tax:** $${propertyTax || 0}
**Monthly Insurance:** $${insurance || 0}

**Calculated Values:**
- Loan Principal: $${principal}
- Monthly P&I Payment: $${monthlyPayment.toFixed(2)}
- Total Monthly (with tax & insurance): $${totalMonthly.toFixed(2)}
- Total Interest Paid: $${totalInterest.toFixed(2)}
- Total Amount Paid: $${totalPaid.toFixed(2)}

**Yearly Amortization Summary:**
${yearlySchedule.map(y => `Year ${y.year}: Payment $${y.payment} | Principal $${y.principal} | Interest $${y.interest} | Balance $${y.balance}`).join("\n")}

Please provide a detailed loan analysis with:

1. **Loan Summary** — Key figures at a glance
2. **Monthly Payment Breakdown** — P&I vs. tax vs. insurance
3. **Amortization Analysis** — How much goes to principal vs. interest over time (early vs. late years)
4. **Comparison Table** — Compare 15-year vs. 20-year vs. 30-year scenarios
5. **Impact of Extra Payments** — How additional payments shorten the loan and save on interest
6. **Total Cost Analysis** — Full cost of the loan over its lifetime
7. **Tips & Recommendations** — 5-7 actionable insights to save money on the loan

Format as a professional loan analysis report. Use markdown tables. Be specific with dollar amounts.`;

    const client = getClient();
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 3000,
    });

    const result = completion.choices[0]?.message?.content || "No response generated.";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Unknown error" }, { status: 500 });
  }
}
