import { PackingItem } from "@/types";
import { Sun, CheckSquare, Square, Umbrella, Shirt, Briefcase, Glasses } from "lucide-react";

interface PackingListProps {
  items: PackingItem[];
  onToggleItem: (index: number) => void;
}

export default function PackingList({ items, onToggleItem }: PackingListProps) {
  // Get all unique categories present in items, ensuring we support standard and custom categories dynamically
  const uniqueCategories = Array.from(new Set(items.map(item => item.category || 'Other')));
  const categoriesOrder = ['Documents', 'Clothing', 'Gear', 'Other'];
  
  // Sort categories according to categoriesOrder, putting any unknown custom categories at the end
  const categories = uniqueCategories.sort((a, b) => {
    const indexA = categoriesOrder.indexOf(a);
    const indexB = categoriesOrder.indexOf(b);
    const posA = indexA === -1 ? 99 : indexA;
    const posB = indexB === -1 ? 99 : indexB;
    return posA - posB;
  });

  const getIcon = (category: string) => {
    switch (category) {
      case 'Documents': return <Briefcase className="h-4 w-4 mr-2" />;
      case 'Clothing': return <Shirt className="h-4 w-4 mr-2" />;
      case 'Gear': return <Umbrella className="h-4 w-4 mr-2" />;
      default: return <Glasses className="h-4 w-4 mr-2" />;
    }
  };

  return (
    <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 overflow-hidden">
      <div className="bg-orange-50 dark:bg-orange-900/20 px-6 py-4 border-b border-orange-100 dark:border-orange-900/30 flex items-center">
        <Sun className="h-5 w-5 text-orange-500 mr-2" />
        <h3 className="text-lg font-bold text-gray-900 dark:text-white">Weather-Aware Packing List</h3>
      </div>
      
      <div className="p-6">
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Check off items as you pack them. This list was generated dynamically based on your destination's typical weather and your planned activities.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {categories.map((category) => {
            const categoryItems = items.map((item, i) => ({ ...item, originalIndex: i })).filter(item => item.category === category);
            
            if (categoryItems.length === 0) return null;

            return (
              <div key={category}>
                <h4 className="flex items-center text-sm font-semibold text-gray-900 dark:text-white mb-3 uppercase tracking-wider">
                  {getIcon(category)} {category}
                </h4>
                <ul className="space-y-2">
                  {categoryItems.map((item) => (
                    <li 
                      key={item.originalIndex}
                      className="flex items-start cursor-pointer hover:bg-gray-50 dark:hover:bg-zinc-700/50 p-2 -mx-2 rounded-md transition-colors"
                      onClick={() => onToggleItem(item.originalIndex)}
                    >
                      <button className="flex-shrink-0 mt-0.5 text-blue-600 focus:outline-none">
                        {item.isPacked ? (
                          <CheckSquare className="h-5 w-5 text-blue-500" />
                        ) : (
                          <Square className="h-5 w-5 text-gray-300 dark:text-gray-500" />
                        )}
                      </button>
                      <span className={`ml-3 text-sm ${item.isPacked ? 'text-gray-400 dark:text-gray-500 line-through' : 'text-gray-700 dark:text-gray-300'}`}>
                        {item.item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}