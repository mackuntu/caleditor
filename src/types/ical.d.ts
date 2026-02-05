declare module "ical.js" {
  export function parse(input: string): unknown[];

  export class Component {
    constructor(jCalData: unknown[] | string);
    getAllSubcomponents(name: string): Component[];
    addSubcomponent(component: Component): void;
    updatePropertyWithValue(name: string, value: unknown): void;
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

  export class Time {
    static fromJSDate(date: Date, useUTC?: boolean): Time;
    toJSDate(): Date;
  }
}
