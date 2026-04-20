import { beforeEach, describe, expect, it, vi } from 'vitest';

const findOneMock = vi.fn();

class ContactMock {
  constructor(data) {
    Object.assign(this, data);
    this._id = this._id || 'contact-1';
    this.save = vi.fn(async () => this);
  }

  static findOne(...args) {
    return findOneMock(...args);
  }
}

vi.mock('../models/Contact.js', () => ({
  default: ContactMock,
}));

describe('booking to contact conversion', () => {
  beforeEach(() => {
    findOneMock.mockReset();
  });

  it('creates a lead contact when no existing contact exists', async () => {
    findOneMock.mockResolvedValue(null);
    const { convertBookingToContact } = await import('../services/automationService.js');

    const booking = {
      _id: 'booking-1',
      userName: 'Ava Stone',
      userEmail: 'ava@example.com',
      userPhone: '9999999999',
      score: 72,
    };

    const contact = await convertBookingToContact(booking, 'company-1');

    expect(contact.firstName).toBe('Ava');
    expect(contact.lastName).toBe('Stone');
    expect(contact.companyId).toBe('company-1');
    expect(contact.bookings).toEqual(['booking-1']);
    expect(contact.leadScore).toBe(72);
  });

  it('links the booking to an existing contact instead of creating a duplicate', async () => {
    const existingContact = {
      _id: 'contact-existing',
      bookings: [],
      save: vi.fn(async function save() {
        return this;
      }),
    };
    findOneMock.mockResolvedValue(existingContact);
    const { convertBookingToContact } = await import('../services/automationService.js');

    const booking = {
      _id: 'booking-2',
      userName: 'Leo Grant',
      userEmail: 'leo@example.com',
      userPhone: '8888888888',
      score: 40,
    };

    const contact = await convertBookingToContact(booking, 'company-1');

    expect(contact).toBe(existingContact);
    expect(existingContact.bookings).toContain('booking-2');
    expect(existingContact.save).toHaveBeenCalled();
  });
});
