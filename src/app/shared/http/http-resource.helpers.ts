import { httpResource } from '@angular/common/http';

type Mapper<TDto, TDomain> = (dto: TDto) => TDomain;

export function createHttpResourceList<TDto, TDomain>(
  request: () => string,
  options: {
    defaultValue?: TDomain[];
    map: Mapper<TDto, TDomain>;
  },
) {
  return httpResource<TDomain[]>(request, {
    defaultValue: options.defaultValue ?? [],
    parse: (data: unknown): TDomain[] => {
      if (!Array.isArray(data)) return [];
      return (data as unknown[]).map((item) => options.map(item as TDto));
    },
  });
}
