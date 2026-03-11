import math
from datetime import date, timedelta


def goal_projection(current: float, monthly_contribution: float, target: float) -> dict:
    remaining = target - current
    if remaining <= 0:
        return {"months_to_goal": 0, "projected_date": date.today().isoformat()}
    if monthly_contribution <= 0:
        return {"months_to_goal": None, "projected_date": None}
    months = math.ceil(remaining / monthly_contribution)
    projected = date.today() + timedelta(days=months * 30)
    return {"months_to_goal": months, "projected_date": projected.isoformat()}


def loan_payoff(
    outstanding: float, interest_rate: float, emi: float, extra_payment: float = 0
) -> dict:
    if emi <= 0:
        return {"months": None, "total_interest": 0, "savings_vs_no_extra": 0}

    monthly_rate = interest_rate / 100 / 12

    # Without extra payment
    balance = outstanding
    months_normal = 0
    interest_normal = 0.0
    while balance > 0 and months_normal < 600:
        interest = balance * monthly_rate
        interest_normal += interest
        balance = balance + interest - emi
        months_normal += 1

    # With extra payment
    balance = outstanding
    months_extra = 0
    interest_extra = 0.0
    total_emi = emi + extra_payment
    while balance > 0 and months_extra < 600:
        interest = balance * monthly_rate
        interest_extra += interest
        balance = balance + interest - total_emi
        months_extra += 1

    return {
        "months": months_extra,
        "total_interest": round(interest_extra, 2),
        "savings_vs_no_extra": round(interest_normal - interest_extra, 2),
    }


def savings_forecast(current_savings: float, monthly_saving: float, months: int) -> dict:
    projected = current_savings + (monthly_saving * months)
    return {"projected_amount": round(projected, 2)}


def emergency_runway(total_liquid: float, monthly_expenses: float) -> dict:
    if monthly_expenses <= 0:
        return {"months_covered": 999}
    return {"months_covered": round(total_liquid / monthly_expenses, 1)}


def affordability_check(
    purchase_amount: float,
    monthly_income: float,
    monthly_expenses: float,
    savings: float,
) -> dict:
    monthly_surplus = monthly_income - monthly_expenses
    can_afford_outright = savings >= purchase_amount
    months_to_save = math.ceil((purchase_amount - savings) / monthly_surplus) if monthly_surplus > 0 and savings < purchase_amount else 0

    if can_afford_outright:
        impact = "You can buy this outright from savings."
        remaining_savings = savings - purchase_amount
        months_of_expenses = (remaining_savings / monthly_expenses) if monthly_expenses > 0 else 999
        if months_of_expenses < 3:
            impact += " Warning: this would leave less than 3 months of emergency fund."
    elif monthly_surplus > 0:
        impact = f"You would need to save for {months_to_save} more months to afford this."
    else:
        impact = "This purchase is not affordable given your current cash flow."

    return {
        "can_afford": can_afford_outright,
        "months_to_save": months_to_save,
        "impact_summary": impact,
    }
