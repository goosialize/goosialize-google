<?php

declare(strict_types=1);

namespace Goosialize\Google\Analytics\Reporting;

final class ReportRequestBuilder
{
    public function __construct(private ?ReportingScope $scope = null)
    {
    }

    /**
     * @return array<string, mixed>
     */
    public function build(
        ReportDefinition $definition,
        DateRange $dateRange
    ): array {
        $request = [
            '_reportId' => $definition->id(),
            'dateRanges' => [
                $dateRange->toApiArray(),
            ],
            'dimensions' => array_map(
                static fn (string $name): array => [
                    'name' => $name,
                ],
                $definition->dimensions()
            ),
            'metrics' => array_map(
                static fn (string $name): array => [
                    'name' => $name,
                ],
                $definition->metrics()
            ),
            'limit' => $definition->limit(),
        ];

        $filter = $this->scope?->dimensionFilter();
        if ($definition->id() === 'organic_social') {
            $social = ['filter' => [
                'fieldName' => 'sessionDefaultChannelGroup',
                'stringFilter' => ['matchType' => 'EXACT', 'value' => 'Organic Social', 'caseSensitive' => true],
            ]];
            $filter = $filter === null ? $social : ['andGroup' => ['expressions' => [$filter, $social]]];
        }
        if ($filter !== null) {
            $request['dimensionFilter'] = $filter;
        }
        return $request;
    }
}
