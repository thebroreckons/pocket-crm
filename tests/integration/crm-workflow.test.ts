import { describe, it, expect, vi, beforeEach } from 'vitest'

/**
 * Integration test: Simulates the full CRM workflow
 * Create Contact → Create Deal → Move Deal Stage → Close Deal
 *
 * This test mocks the API layer and verifies data consistency
 * across operations, similar to end-to-end but without a running server.
 */

// Mock the entire Prisma client
const db: Record<string, any[]> = {
  contacts: [],
  deals: [],
  activities: [],
}

let nextContactId = 1
let nextDealId = 1

const mockPrisma = {
  contact: {
    findMany: vi.fn(async (args: any) => {
      let results = [...db.contacts]
      if (args?.where?.userId) {
        results = results.filter((c) => c.userId === args.where.userId)
      }
      return results
    }),
    findFirst: vi.fn(async (args: any) => {
      return (
        db.contacts.find(
          (c) =>
            c.id === args?.where?.id &&
            (args?.where?.userId ? c.userId === args.where.userId : true)
        ) || null
      )
    }),
    create: vi.fn(async (args: any) => {
      const contact = {
        id: `contact-${nextContactId++}`,
        ...args.data,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      }
      db.contacts.push(contact)
      return contact
    }),
    update: vi.fn(async (args: any) => {
      const idx = db.contacts.findIndex((c) => c.id === args.where.id)
      if (idx === -1) throw new Error('Not found')
      db.contacts[idx] = { ...db.contacts[idx], ...args.data, updatedAt: new Date().toISOString() }
      return db.contacts[idx]
    }),
    delete: vi.fn(async (args: any) => {
      const idx = db.contacts.findIndex((c) => c.id === args.where.id)
      if (idx !== -1) db.contacts.splice(idx, 1)
    }),
  },
  deal: {
    findMany: vi.fn(async (args: any) => {
      let results = [...db.deals]
      if (args?.where?.userId) {
        results = results.filter((d) => d.userId === args.where.userId)
      }
      if (args?.where?.stage) {
        results = results.filter((d) => d.stage === args.where.stage)
      }
      return results
    }),
    findFirst: vi.fn(async (args: any) => {
      return (
        db.deals.find(
          (d) =>
            d.id === args?.where?.id &&
            (args?.where?.userId ? d.userId === args.where.userId : true)
        ) || null
      )
    }),
    create: vi.fn(async (args: any) => {
      const deal = {
        id: `deal-${nextDealId++}`,
        ...args.data,
        stage: args.data.stage || 'lead',
        value: args.data.value ?? 0,
        probability: args.data.probability ?? 20,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        contact: db.contacts.find((c) => c.id === args.data.contactId) || null,
      }
      db.deals.push(deal)
      return deal
    }),
    update: vi.fn(async (args: any) => {
      const idx = db.deals.findIndex((d) => d.id === args.where.id)
      if (idx === -1) throw new Error('Not found')
      db.deals[idx] = {
        ...db.deals[idx],
        ...args.data,
        updatedAt: new Date().toISOString(),
      }
      return db.deals[idx]
    }),
    delete: vi.fn(async (args: any) => {
      const idx = db.deals.findIndex((d) => d.id === args.where.id)
      if (idx !== -1) db.deals.splice(idx, 1)
    }),
  },
}

// ---- WORKFLOW TEST FUNCTIONS (simulating the API behavior) ----

const TEST_USER = { id: 'test-user-integration', email: 'integration@test.com' }

async function createContact(data: {
  firstName: string
  lastName: string
  email?: string
  company?: string
  tags?: string[]
}) {
  const contact = await mockPrisma.contact.create({
    data: {
      ...data,
      userId: TEST_USER.id,
      tags: JSON.stringify(data.tags || []),
      customFields: '{}',
    },
  })
  return contact
}

async function createDeal(data: {
  contactId: string
  name: string
  value?: number
  stage?: string
}) {
  // Verify contact belongs to user
  const contact = await mockPrisma.contact.findFirst({
    where: { id: data.contactId, userId: TEST_USER.id },
  })
  if (!contact) throw new Error('Contact not found')

  const deal = await mockPrisma.deal.create({
    data: {
      ...data,
      userId: TEST_USER.id,
    },
  })
  return deal
}

async function updateDealStage(dealId: string, stage: string) {
  const existing = await mockPrisma.deal.findFirst({
    where: { id: dealId, userId: TEST_USER.id },
  })
  if (!existing) throw new Error('Deal not found')

  return mockPrisma.deal.update({
    where: { id: dealId },
    data: { stage },
  })
}

async function closeDeal(dealId: string, won: boolean) {
  const existing = await mockPrisma.deal.findFirst({
    where: { id: dealId, userId: TEST_USER.id },
  })
  if (!existing) throw new Error('Deal not found')

  return mockPrisma.deal.update({
    where: { id: dealId },
    data: { stage: won ? 'closed_won' : 'closed_lost' },
  })
}

async function getDealsByStage(stage: string) {
  return mockPrisma.deal.findMany({
    where: { userId: TEST_USER.id, stage },
  })
}

describe('CRM Workflow Integration', () => {
  beforeEach(() => {
    // Reset in-memory DB before each test
    db.contacts = []
    db.deals = []
    db.activities = []
    nextContactId = 1
    nextDealId = 1
    vi.clearAllMocks()
  })

  it('completes full workflow: create contact → create deal → move stages → close won', async () => {
    // Step 1: Create a contact
    const contact = await createContact({
      firstName: 'Alice',
      lastName: 'Johnson',
      email: 'alice@company.com',
      company: 'TechCorp',
      tags: ['enterprise', 'vip'],
    })

    expect(contact.id).toBe('contact-1')
    expect(contact.firstName).toBe('Alice')
    expect(db.contacts.length).toBe(1)

    // Step 2: Create a deal for this contact
    const deal = await createDeal({
      contactId: contact.id,
      name: 'Q4 Software License',
      value: 150000,
    })

    expect(deal.id).toBe('deal-1')
    expect(deal.stage).toBe('lead') // default stage
    expect(deal.value).toBe(150000)
    expect(deal.contactId).toBe(contact.id)
    expect(db.deals.length).toBe(1)

    // Step 3: Move deal stage to qualified
    const qualified = await updateDealStage(deal.id, 'qualified')
    expect(qualified.stage).toBe('qualified')

    // Step 4: Move to proposal
    const proposal = await updateDealStage(deal.id, 'proposal')
    expect(proposal.stage).toBe('proposal')

    // Step 5: Move to negotiation
    const negotiation = await updateDealStage(deal.id, 'negotiation')
    expect(negotiation.stage).toBe('negotiation')

    // Step 6: Close won
    const closed = await closeDeal(deal.id, true)
    expect(closed.stage).toBe('closed_won')

    // Verify deal is no longer in active stages
    const activeDeals = await getDealsByStage('closed_won')
    expect(activeDeals.length).toBe(1)
    expect(activeDeals[0].id).toBe(deal.id)
  })

  it('handles deal that ends up closed_lost', async () => {
    const contact = await createContact({
      firstName: 'Bob',
      lastName: 'Smith',
      email: 'bob@corp.com',
    })

    const deal = await createDeal({
      contactId: contact.id,
      name: 'Small Deal',
      value: 5000,
    })

    const moved = await updateDealStage(deal.id, 'qualified')
    expect(moved.stage).toBe('qualified')

    const lost = await closeDeal(deal.id, false)
    expect(lost.stage).toBe('closed_lost')
  })

  it('maintains data consistency across multiple contacts and deals', async () => {
    // Create two contacts
    const contact1 = await createContact({
      firstName: 'User',
      lastName: 'One',
      email: 'one@test.com',
      company: 'Company A',
    })
    const contact2 = await createContact({
      firstName: 'User',
      lastName: 'Two',
      email: 'two@test.com',
      company: 'Company B',
    })

    expect(db.contacts.length).toBe(2)

    // Create two deals for contact1, one for contact2
    const deal1 = await createDeal({ contactId: contact1.id, name: 'Deal A1', value: 10000 })
    const deal2 = await createDeal({ contactId: contact1.id, name: 'Deal A2', value: 20000 })
    const deal3 = await createDeal({ contactId: contact2.id, name: 'Deal B1', value: 30000 })

    expect(db.deals.length).toBe(3)

    // Move deals through stages
    await updateDealStage(deal1.id, 'qualified')
    await updateDealStage(deal2.id, 'proposal')
    await closeDeal(deal3.id, true)

    // Verify stage filtering
    const qualifiedDeals = await getDealsByStage('qualified')
    expect(qualifiedDeals.length).toBe(1)
    expect(qualifiedDeals[0].id).toBe(deal1.id)

    const closedDeals = await getDealsByStage('closed_won')
    expect(closedDeals.length).toBe(1)
    expect(closedDeals[0].id).toBe(deal3.id)

    // Verify total deal value per contact
    const contact1Deals = db.deals.filter((d) => d.contactId === contact1.id)
    const totalValue = contact1Deals.reduce((sum, d) => sum + d.value, 0)
    expect(totalValue).toBe(30000) // 10000 + 20000
  })

  it('prevents creating deal for non-existent contact', async () => {
    await expect(
      createDeal({ contactId: 'nonexistent', name: 'Impossible Deal' })
    ).rejects.toThrow('Contact not found')
  })

  it('prevents updating non-existent deal', async () => {
    await expect(updateDealStage('nonexistent', 'qualified')).rejects.toThrow('Deal not found')
  })
})
