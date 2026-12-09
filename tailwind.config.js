import defaultTheme from 'tailwindcss/defaultTheme';
import forms from '@tailwindcss/forms';
import animate from 'tailwindcss-animate';

/** @type {import('tailwindcss').Config} */
export default {
    content: ['./index.html', './src/**/*.{vue,js}'],
    // Mode gelap mengikuti atribut data-t di elemen akar (pilihan di toolbar), bukan pengaturan perangkat.
    darkMode: ['selector', '[data-t="dark"]'],

    theme: {
        extend: {
            screens: {
                'xs': '400px',
                ...defaultTheme.screens,
            },
            fontFamily: {
                sans: ['DIN Pro', 'Inter', 'Montserrat', ...defaultTheme.fontFamily.sans],
                heading: ['DIN Pro', 'Montserrat', 'Inter', ...defaultTheme.fontFamily.sans],
            },
            // Ukuran teks bisa dipilih (dimensi Ukuran teks): semua ukuran sampai 4xl dikalikan --fs (src/design/themes/ukuran-teks.css).
            fontSize: {
                xs: ['calc(13px * var(--fs, 1))', { lineHeight: '1.125rem' }],
                sm: ['calc(14px * var(--fs, 1))', { lineHeight: '1.375rem' }],
                base: ['calc(15px * var(--fs, 1))', { lineHeight: '1.625rem' }],
                lg: ['calc(17px * var(--fs, 1))', { lineHeight: '1.625rem' }],
                xl: ['calc(21px * var(--fs, 1))', { lineHeight: '1.875rem' }],
                '2xl': ['calc(23px * var(--fs, 1))', { lineHeight: '2rem' }],
                '3xl': ['calc(27px * var(--fs, 1))', { lineHeight: '2.25rem' }],
                '4xl': ['calc(31px * var(--fs, 1))', { lineHeight: '2.5rem' }],
                '5xl': ['43px', { lineHeight: '1' }],
                '6xl': ['55px', { lineHeight: '1' }],
                '7xl': ['67px', { lineHeight: '1' }],
                '8xl': ['91px', { lineHeight: '1' }],
                '9xl': ['123px', { lineHeight: '1' }],
            },
            fontWeight: {
                // font-bold dipetakan ke 600 (semibold) agar tidak terlalu tebal
                bold: '600',
            },
            spacing: {
                '4.5': '1.125rem',
            },
            colors: {
                border: 'hsl(var(--border))',
                input: 'hsl(var(--input))',
                ring: 'hsl(var(--ring))',
                background: 'hsl(var(--background))',
                foreground: 'hsl(var(--foreground))',
                primary: {
                    DEFAULT: 'hsl(var(--primary))',
                    foreground: 'hsl(var(--primary-foreground))',
                },
                secondary: {
                    DEFAULT: 'hsl(var(--secondary))',
                    foreground: 'hsl(var(--secondary-foreground))',
                },
                // Acuan: hex tetap (#D90000). Diganti token supaya ikut tema dan mode gelap (--destructive = bad-ink).
                destructive: {
                    DEFAULT: 'hsl(var(--destructive))',
                    foreground: 'hsl(var(--destructive-foreground))',
                },
                muted: {
                    DEFAULT: 'hsl(var(--muted))',
                    foreground: 'hsl(var(--muted-foreground))',
                },
                accent: {
                    DEFAULT: 'hsl(var(--accent))',
                    foreground: 'hsl(var(--accent-foreground))',
                },
                popover: {
                    DEFAULT: 'hsl(var(--popover))',
                    foreground: 'hsl(var(--popover-foreground))',
                },
                card: {
                    DEFAULT: 'hsl(var(--card))',
                    foreground: 'hsl(var(--card-foreground))',
                },
                // ── LSI Brand Color Palettes ──────────────────────────
                // EARTHY PALETTE — replaces ALL green, blue, indigo, teal, cyan, sky, emerald
                indigo: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                blue: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                teal: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                cyan: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                sky: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                green: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                emerald: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#60241E', 600: '#501e19', 700: '#401814',
                    800: '#30120f', 900: '#200c0a', 950: '#100605',
                },
                // Neutrals (Warm Brown tones)
                gray: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#7a6f66', 600: '#655c54', 700: '#504943',
                    800: '#3b3631', 900: '#26231f', 950: '#000000',
                },
                slate: {
                    50: '#fff5ea', 100: '#ffeed6', 200: '#fbd7b0', 300: '#f7941d',
                    400: '#d97a0f', 500: '#7a6f66', 600: '#655c54', 700: '#504943',
                    800: '#3b3631', 900: '#26231f', 950: '#000000',
                },
                // LSI OREN (#f7941d) — replaces red, rose & pink (REJECT/BELUM DITINDAK)
                red: {
                    50: '#fdf3e3', 100: '#fae0bd', 200: '#f7cc85', 300: '#f4b54d',
                    400: '#f69e2b', 500: '#D90000', 600: '#B80000', 700: '#910000',
                    800: '#6E0000', 900: '#4F0000', 950: '#331a03',
                },
                rose: {
                    50: '#fdf3e3', 100: '#fae0bd', 200: '#f7cc85', 300: '#f4b54d',
                    400: '#f69e2b', 500: '#D90000', 600: '#B80000', 700: '#910000',
                    800: '#6E0000', 900: '#4F0000', 950: '#331a03',
                },
                pink: {
                    50: '#fdf3e3', 100: '#fae0bd', 200: '#f7cc85', 300: '#f4b54d',
                    400: '#f69e2b', 500: '#D90000', 600: '#B80000', 700: '#910000',
                    800: '#6E0000', 900: '#4F0000', 950: '#331a03',
                },
                // LSI BROWN (#7a6f66) — replaces purple & violet
                purple: {
                    50: '#f6f4f3', 100: '#e8e4e1', 200: '#d0c9c4', 300: '#b3aaa2',
                    400: '#968a80', 500: '#7a6f66', 600: '#655c54', 700: '#504943',
                    800: '#3b3631', 900: '#26231f', 950: '#14110f',
                },
                violet: {
                    50: '#f6f4f3', 100: '#e8e4e1', 200: '#d0c9c4', 300: '#b3aaa2',
                    400: '#968a80', 500: '#7a6f66', 600: '#655c54', 700: '#504943',
                    800: '#3b3631', 900: '#26231f', 950: '#14110f',
                },
                // LSI OREN (#f7941d) — replaces amber, orange & yellow
                amber: {
                    50: '#fdf3e3', 100: '#fae0bd', 200: '#f7cc85', 300: '#f4b54d',
                    400: '#f69e2b', 500: '#f7941d', 600: '#d97a0f', 700: '#b0620a',
                    800: '#804708', 900: '#562f06', 950: '#331a03',
                },
                orange: {
                    50: '#fdf3e3', 100: '#fae0bd', 200: '#f7cc85', 300: '#f4b54d',
                    400: '#f69e2b', 500: '#f7941d', 600: '#d97a0f', 700: '#b0620a',
                    800: '#804708', 900: '#562f06', 950: '#331a03',
                },
                yellow: {
                    50: '#fdf3e3', 100: '#fae0bd', 200: '#f7cc85', 300: '#f4b54d',
                    400: '#f69e2b', 500: '#f7941d', 600: '#d97a0f', 700: '#b0620a',
                    800: '#804708', 900: '#562f06', 950: '#331a03',
                },
            },
            // Dimensi Bentuk (src/design/themes/bentuk.css): kartu, kontrol, dan label punya radius sendiri.
            // Acuan: xl/lg/md/sm diturunkan dari satu --radius, sehingga kartu dan tombol tidak bisa berbeda.
            borderRadius: {
                xl: 'var(--r-card)',
                lg: 'var(--r-card)',
                md: 'var(--r-ctl)',
                sm: 'var(--r-badge)',
            },
            keyframes: {
                'accordion-down': {
                    from: { height: 0 },
                    to: { height: 'var(--radix-accordion-content-height)' },
                },
                'accordion-up': {
                    from: { height: 'var(--radix-accordion-content-height)' },
                    to: { height: 0 },
                },
            },
            animation: {
                'accordion-down': 'accordion-down 0.2s ease-out',
                'accordion-up': 'accordion-up 0.2s ease-out',
            },
        },
    },

    plugins: [forms, animate],
};
