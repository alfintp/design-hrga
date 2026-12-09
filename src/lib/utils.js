import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
    return twMerge(clsx(inputs));
}

export function formatBerat(value) {
    if (value === null || value === undefined || value === "") return "0";
    return parseFloat(Number(value).toFixed(3)).toString();
}

export function formatMoney(val, currency = 'IDR') {
    const num = Number(val) || 0;
    const code = currency || 'IDR';
    if (code === 'IDR') {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).format(num);
    }
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: code,
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
}

export function formatIDR(val) {
    return formatMoney(val, 'IDR');
}
