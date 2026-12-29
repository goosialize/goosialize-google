<?php

declare(strict_types=1);

namespace Goosialize\Google\Analytics\Reporting;

use InvalidArgumentException;

/**
 * Read-only, site-configured GA4 reporting scope. The requested market may
 * select the configured country or all countries; it cannot change hosts.
 */
final class ReportingScope
{
    /** @var list<string> */
    private array $hostnames;
    private ?string $market;
    private string $marketLabel;
    private string $country;

    public function __construct(
        mixed $configuredHosts = '',
        mixed $configuredMarket = '',
        mixed $configuredMarketLabel = '',
        mixed $requestedCountry = 'all'
    ) {
        if (!is_string($configuredHosts) || !is_string($configuredMarket)
            || !is_string($configuredMarketLabel) || !is_string($requestedCountry)) {
            throw new InvalidArgumentException('Invalid reporting scope.');
        }
        $this->hostnames = [];
        foreach (explode(',', $configuredHosts) as $raw) {
            $host = strtolower(trim($raw));
            if ($host === '') {
                if (trim($configuredHosts) !== '') {
                    throw new InvalidArgumentException('Empty configured hostname.');
                }
                continue;
            }
            if (strlen($host) > 253 || !preg_match('/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/D', $host)) {
                throw new InvalidArgumentException('Invalid configured hostname.');
            }
            $this->hostnames[] = $host;
        }
        $this->hostnames = array_values(array_unique($this->hostnames));
        $market = strtoupper(trim($configuredMarket));
        if ($market !== '' && !preg_match('/^[A-Z]{2}$/D', $market)) {
            throw new InvalidArgumentException('Invalid configured market.');
        }
        $this->market = $market === '' ? null : $market;
        $label = trim($configuredMarketLabel);
        $this->marketLabel = $label === '' ? $market : $label;
        if ($requestedCountry !== 'all' && $requestedCountry !== $this->market) {
            throw new InvalidArgumentException('Requested country is not configured.');
        }
        $this->country = $requestedCountry;
    }

    /** @return array<string,mixed>|null */
    public function dimensionFilter(): ?array
    {
        $filters = [];
        if ($this->hostnames !== []) {
            $filters[] = ['filter' => [
                'fieldName' => 'hostName',
                'inListFilter' => [
                    'values' => $this->hostnames,
                    'caseSensitive' => false,
                ],
            ]];
        }
        if ($this->country !== 'all') {
            $filters[] = ['filter' => [
                'fieldName' => 'countryId',
                'stringFilter' => [
                    'matchType' => 'EXACT',
                    'value' => $this->country,
                    'caseSensitive' => true,
                ],
            ]];
        }
        return count($filters) > 1
            ? ['andGroup' => ['expressions' => $filters]]
            : ($filters[0] ?? null);
    }

    /** @return array<string,mixed> */
    public function payload(): array
    {
        $countries = [['id' => 'all', 'label' => 'All countries']];
        if ($this->market !== null) {
            $countries[] = ['id' => $this->market, 'label' => $this->marketLabel];
        }
        return [
            'hostnames' => $this->hostnames,
            'countries' => $countries,
            'country' => $this->country,
        ];
    }
}
