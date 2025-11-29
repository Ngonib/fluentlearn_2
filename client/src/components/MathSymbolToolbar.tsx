import { Button } from "@/components/ui/button";

interface MathSymbolToolbarProps {
  onSymbolClick: (symbol: string) => void;
}

const mathSymbols = [
  '±', '×', '÷', '≠', '≈', '≤', '≥', '∑', '∏', '√', '∛', '∜',
  'π', '∞', '∫', '∂', '∇', '∆', 'θ', 'α', 'β', 'γ', 'δ', 'ε'
];

export default function MathSymbolToolbar({ onSymbolClick }: MathSymbolToolbarProps) {
  return (
    <div className="mb-2 p-2 bg-muted rounded-md flex flex-wrap gap-2">
      {mathSymbols.map((symbol) => (
        <Button
          key={symbol}
          type="button"
          onClick={() => onSymbolClick(symbol)}
          variant="outline"
          className="w-8 h-8 p-0"
        >
          {symbol}
        </Button>
      ))}
    </div>
  );
}
