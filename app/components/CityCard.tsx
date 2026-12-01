import Link from "next/link";
import type { CityDirectoryEntry } from "@/app/lib/cityData";
import { MaturityTag } from "@/app/components/MaturityBadge";
import { cityMaturity } from "@/app/lib/pipelineMaturity";

export type CityCardProps = {
  city: CityDirectoryEntry;
};

export default function CityCard({ city }: CityCardProps) {
  return (
    <Link
      prefetch={false}
      href={`/${city.stateCode}/${city.slug}`}
      aria-label={`${city.name}, ${city.stateName}: meetings and topics`}
      className="group flex flex-col h-full p-6 border border-gray-200 rounded-lg hover:border-blue-400 hover:shadow-md focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 transition-all dark:border-gray-700 dark:hover:border-blue-500"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-xl font-medium mb-2">
          {city.name}, {city.stateName}
        </h3>
        <span
          aria-hidden="true"
          className="text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform shrink-0 mt-1"
        >
          →
        </span>
      </div>
      <MaturityTag level={cityMaturity(city.stateCode, city.slug).level} className="self-start mb-2" />
      <p className="text-gray-600 dark:text-gray-400">{city.summary}</p>
      <span className="inline-block mt-auto pt-3 text-sm font-medium text-blue-600 dark:text-blue-400">
        Meetings and topics
      </span>
    </Link>
  );
}
