declare module "ical.js" {
  export function parse(input: string): unknown[];

  export class Property {
    getParameter(name: string): string | null;
    getFirstValue(): unknown;
  }

  export class Component {
    constructor(jCalData: unknown[] | string);
    getAllSubcomponents(name: string): Component[];
    addSubcomponent(component: Component): void;
    updatePropertyWithValue(name: string, value: unknown): void;
    getFirstPropertyValue(name: string): unknown;
    getFirstProperty(name: string): Property | null;
    toString(): string;
  }

  export class Event {
    constructor(component: Component);
    uid: string;
    summary: string;
    description: string | null;
    location: string | null;
    startDate: Time;
    endDate: Time;
  }

  export class Timezone {
    tzid: string;
    component: Component;
  }

  export class Time {
    static fromJSDate(date: Date, useUTC?: boolean): Time;
    toJSDate(): Date;
    toString(): string;
    zone: Timezone | null;
    isDate: boolean;
  }

  export class Recur {
    constructor(data: Record<string, string>);
    toString(): string;
    freq: string;
    interval: number;
    count: number;
    until: Time | null;
    parts: Record<string, unknown>;
  }
}
