import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  placeholder?: string;
  className?: string;
  size?: "sm" | "lg";
  onSearch?: (query: string) => void;
}

const SearchBar = ({
  placeholder = "Search dispensaries, products, strains...",
  className = "",
  size = "sm",
  onSearch,
}: SearchBarProps) => {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    if (onSearch) {
      onSearch(query.trim());
    } else {
      navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} className={`relative ${className}`}>
      <Search className={`absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground ${size === "lg" ? "w-5 h-5" : "w-4 h-4"}`} />
      <Input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        className={`${size === "lg" ? "pl-11 pr-4 py-6 text-base" : "pl-9 pr-4 py-2 text-sm"} bg-secondary/50 border-secondary focus:border-primary`}
      />
    </form>
  );
};

export default SearchBar;
