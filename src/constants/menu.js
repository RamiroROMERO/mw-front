import { adminRoot } from './defaultValues';

const data = [
  // Producción (`production`, órdenes de producción): oculto del menú el 2026-12-07; el módulo está desmontado en el back (sin datos reales y sin privilegios).
  // Las pantallas siguen en `src/views/app/production` y el bloque se recupera del historial de git si el módulo se redefine.
  {
    id: 'dashboards',
    icon: 'bi bi-bar-chart',
    label: 'menu.dashboards',
    to: `${adminRoot}/dashboards`,
    subs: [
      {
        id: 'dashboards-hospital',
        icon: 'bi bi-hospital',
        label: 'menu.hospital',
        to: `${adminRoot}/dashboards/hospital`,
      },
      {
        id: 'dashboards-accounting',
        icon: 'bi bi-calculator',
        label: 'menu.accounting',
        to: `${adminRoot}/dashboards/accounting`,
      },
      {
        id: 'dashboards-administration',
        icon: 'bi bi-speedometer2',
        label: 'menu.administration',
        to: `${adminRoot}/dashboards/administration`,
      },
      {
        id: 'dashboards-banks',
        icon: 'bi bi-bank',
        label: 'menu.banks',
        to: `${adminRoot}/dashboards/banks`,
      },
      {
        id: 'dashboards-humanResources',
        icon: 'bi bi-people',
        label: 'menu.humanResources',
        to: `${adminRoot}/dashboards/humanResources`,
      },
      {
        id: 'dashboards-inventories',
        icon: 'bi bi-boxes',
        label: 'menu.inventories',
        to: `${adminRoot}/dashboards/inventories`,
      },
      {
        id: 'dashboards-billingSales',
        icon: 'simple-icon-list',
        label: 'menu.submenu.billingSales',
        to: `${adminRoot}/dashboards/billingSales`,
      },
      {
        id: 'dashboards-productCatalog',
        icon: 'bi bi-briefcase',
        label: 'menu.productsCatalog',
        to: `${adminRoot}/dashboards/productCatalog`,
      },
    ]
  },
  {
    id: 'hotelManagement',
    icon: 'bi bi-buildings',
    label: 'menu.hotelManagement',
    to: `${adminRoot}/hotelManagement`,
    subs: [
      {
        id: 'hotelManagement-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/hotelManagement/settings`,
        subs: [{
          id: 'hotelManagement-settings-roomsStatus',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.roomsStatus',
          to: `${adminRoot}/hotelManagement/settings/roomsStatus`,
        }, {
          id: 'hotelManagement-settings-roomsTypes',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.roomsTypes',
          to: `${adminRoot}/hotelManagement/settings/roomsTypes`,
        }, {
          id: 'hotelManagement-settings-roomsLevels',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.roomsLevels',
          to: `${adminRoot}/hotelManagement/settings/roomsLevels`,
        }, {
          id: 'hotelManagement-settings-services',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.services',
          to: `${adminRoot}/hotelManagement/settings/services`,
        }, {
          id: 'hotelManagement-settings-roomMealTypes',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.roomMealTypes',
          to: `${adminRoot}/hotelManagement/settings/roomMealTypes`,
        }, {
          id: 'hotelManagement-settings-bookingStatus',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.bookingStatus',
          to: `${adminRoot}/hotelManagement/settings/bookingStatus`,
        }, {
          id: 'hotelManagement-settings-paymentStatus',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.paymentStatus',
          to: `${adminRoot}/hotelManagement/settings/paymentStatus`,
        }, {
          id: 'hotelManagement-settings-bookingChannels',
          icon: 'bi bi-list-ol',
          label: 'menu.hotelManagement.bookingChannels',
          to: `${adminRoot}/hotelManagement/settings/bookingChannels`,
        }, {
          id: 'hotelManagement-settings-countries',
          icon: 'bi bi-list-ol',
          label: 'menu.countries',
          to: `${adminRoot}/hotelManagement/settings/countries`,
        }, {
          id: 'hotelManagement-settings-rooms',
          icon: 'bi bi-building',
          label: 'menu.hotelManagement.rooms',
          to: `${adminRoot}/hotelManagement/settings/rooms`,
        }, {
          id: 'hotelManagement-settings-tables',
          icon: 'bi bi-1-square',
          label: 'menu.hotelManagement.tables',
          to: `${adminRoot}/hotelManagement/settings/tables`,
        }, {
          id: 'hotelManagement-settings-materials',
          icon: 'bi bi-basket',
          label: 'menu.hotelManagement.materials',
          to: `${adminRoot}/hotelManagement/settings/materials`,
        }, {
          id: 'hotelManagement-settings-customers',
          icon: 'bi bi-person',
          label: 'menu.hotelManagement.customers',
          to: `${adminRoot}/hotelManagement/settings/customers`,
        }]
      },
      {
        id: 'hotelManagement-process',
        icon: 'simple-icon-list',
        label: 'menu.submenu.process',
        to: `${adminRoot}/hotelManagement/process`,
        subs: [{
          id: 'hotelManagement-process-reservations',
          icon: 'bi bi-card-checklist',
          label: 'menu.hotelManagement.reservations',
          to: `${adminRoot}/hotelManagement/process/reservations`,
        },{
          id: 'hotelManagement-process-quotes',
          icon: 'bi bi-file-earmark-medical',
          label: 'menu.hotelManagement.quotes',
          to: `${adminRoot}/hotelManagement/process/quotes`,
        }, {
          id: 'hotelManagement-process-restaurantOrders',
          icon: 'bi bi-file-earmark-post',
          label: 'menu.hotelManagement.restaurantOrders',
          to: `${adminRoot}/hotelManagement/process/restaurantOrders`,
        }
        ]
      }
    ]
  },
  {
    id: 'hospitalManagement',
    icon: 'bi bi-hospital',
    label: 'menu.hospitalManagement',
    to: `${adminRoot}/hospitalManagement`,
    subs: [
      {
        id: 'hospitalManagement-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/hospitalManagement/settings`,
        subs: [{
          id: 'hospitalManagement-settings-specialties',
          icon: 'bi bi-file-earmark-medical',
          label: 'menu.hospitalManagement.specialties',
          to: `${adminRoot}/hospitalManagement/settings/specialties`,
        },
        {
          id: 'hospitalManagement-settings-specialists',
          icon: 'bi bi-person-lines-fill',
          label: 'menu.hospitalManagement.specialists',
          to: `${adminRoot}/hospitalManagement/settings/specialists`,
        },
        {
          id: 'hospitalManagement-settings-areasIncome',
          icon: 'simple-icon-list',
          label: 'menu.hospitalManagement.areasIncome',
          to: `${adminRoot}/hospitalManagement/settings/areasIncome`,
        },
        {
          id: 'hospitalManagement-settings-reasonsAdmission',
          icon: 'bi bi-journal-medical',
          label: 'menu.hospitalManagement.reasonsAdmission',
          to: `${adminRoot}/hospitalManagement/settings/reasonsAdmission`,
        },
        {
          id: 'hospitalManagement-settings-rooms',
          icon: 'bi bi-building-check',
          label: 'menu.hospitalManagement.rooms',
          to: `${adminRoot}/hospitalManagement/settings/rooms`,
        }]
      },
      {
        id: 'hospitalManagement-process',
        icon: 'simple-icon-list',
        label: 'menu.submenu.process',
        to: `${adminRoot}/hospitalManagement/process`,
        subs: [{
          id: 'hospitalManagement-process-patientFiles',
          icon: 'bi bi-person-vcard',
          label: 'menu.hospitalManagement.patientFiles',
          to: `${adminRoot}/hospitalManagement/process/patientFiles`,
        },
        {
          id: 'hospitalManagement-process-events',
          icon: 'bi bi-calendar-event',
          label: 'menu.hospitalManagement.events',
          to: `${adminRoot}/hospitalManagement/process/events`,
        },
        {
          id: 'hospitalManagement-process-hospitalizations',
          icon: 'bi bi-clipboard2-pulse',
          label: 'menu.hospitalManagement.hospitalizations',
          to: `${adminRoot}/hospitalManagement/process/hospitalizations`,
        },
        {
          id: 'hospitalManagement-process-scheduledAppointments',
          icon: 'bi bi-calendar2-check',
          label: 'menu.hospitalManagement.scheduledAppointments',
          to: `${adminRoot}/hospitalManagement/process/scheduledAppointments`,
        }]
      },
      {
        id: 'hospitalManagement-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/hospitalManagement/reports`,
        subs: [{
          id: 'hospitalManagement-reports-honorariosReport',
          icon: 'bi bi-bar-chart',
          label: 'menu.hospitalManagement.honorariosReport',
          to: `${adminRoot}/hospitalManagement/reports/honorariosReport`,
        }, {
          id: 'hospitalManagement-reports-managementReport',
          icon: 'bi bi-graph-up-arrow',
          label: 'menu.hospitalManagement.managementReport',
          to: `${adminRoot}/hospitalManagement/reports/managementReport`,
        }]
      }
    ]
  },
  {
    id: 'billing',
    icon: 'bi bi-currency-dollar',
    label: 'menu.billing',
    to: `${adminRoot}/billing`,
    subs: [
      {
        id: 'billing-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/billing/settings`,
        subs: [
          {
            icon: 'bi bi-receipt-cutoff',
            label: 'menu.billingAreas',
            to: `${adminRoot}/billing/settings/billingAreas`,
          },
          {
            icon: 'iconsminds-cash-register-2',
            label: 'menu.cashBoxes',
            to: `${adminRoot}/billing/settings/cashBoxes`,
          },
          {
            icon: 'bi bi-cash-coin',
            label: 'menu.paymentMethods',
            to: `${adminRoot}/billing/settings/paymentMethods`,
          },
          {
            icon: 'bi bi-percent',
            label: 'menu.discounts',
            to: `${adminRoot}/billing/settings/discounts`,
          },
          {
            icon: 'bi bi-shield-check',
            label: 'menu.discountPolicy',
            to: `${adminRoot}/billing/settings/discountPolicy`,
          },
        ],
      },
      {
        id: 'billing-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/billing/process`,
        subs: [
          {
            icon: 'iconsminds-male-female',
            label: 'menu.customers',
            to: `${adminRoot}/billing/process/customers`,
          },
          {
            icon: 'iconsminds-network',
            label: 'menu.customer360',
            to: `${adminRoot}/billing/process/customer360`,
          },
          {
            icon: 'iconsminds-phone-3',
            label: 'menu.collections',
            to: `${adminRoot}/billing/process/collections`,
          },
          {
            icon: 'iconsminds-filter-2',
            label: 'menu.pipeline',
            to: `${adminRoot}/billing/process/pipeline`,
          },
          {
            icon: 'iconsminds-coins',
            label: 'menu.commissions',
            to: `${adminRoot}/billing/process/commissions`,
          },
          {
            icon: 'iconsminds-repeat-6',
            label: 'menu.contracts',
            to: `${adminRoot}/billing/process/contracts`,
          },
          {
            icon: 'iconsminds-box-with-folders',
            label: 'menu.quotes',
            to: `${adminRoot}/billing/process/quotes`,
          },
          {
            icon: 'iconsminds-shopping-cart',
            label: 'menu.billingPurchaseOrders',
            to: `${adminRoot}/billing/process/purchaseOrders`,
          },
          {
            icon: 'iconsminds-billing',
            label: 'menu.invoicing',
            to: `${adminRoot}/billing/process/invoicing`,
          },
          {
            icon: 'iconsminds-financial',
            label: 'menu.pointSales',
            to: `${adminRoot}/billing/process/pointSales`,
          },
          {
            icon: 'simple-icon-docs',
            label: 'menu.custDebitNotes',
            to: `${adminRoot}/billing/process/custDebitNotes`,
          },
          {
            icon: 'simple-icon-docs',
            label: 'menu.custCreditNotes',
            to: `${adminRoot}/billing/process/custCreditNotes`,
          }
        ],
      },
      {
        id: 'billing-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/billing/reports`,
        subs: [
          {
            icon: 'simple-icon-chart',
            label: 'menu.salesReport',
            to: `${adminRoot}/billing/reports/salesReports`,
          },
          {
            icon: 'bi bi-graph-up-arrow',
            label: 'menu.profitability',
            to: `${adminRoot}/billing/reports/profitability`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.generalInvoice',
            to: `${adminRoot}/billing/reports/generalInvoice`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.summaryByProduct',
            to: `${adminRoot}/billing/reports/summaryByProduct`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.salesBySalesperson',
            to: `${adminRoot}/billing/reports/salesBySalesperson`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.monthlySalesCustomer',
            to: `${adminRoot}/billing/reports/monthlySalesCustomer`,
          },
          {
            icon: 'bi bi-bar-chart',
            label: 'menu.boxesReport',
            to: `${adminRoot}/billing/reports/cashReports`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.otherSalesReports',
            to: `${adminRoot}/billing/reports/otherSalesReports`,
          }
        ],
      },
    ],
  },
  {
    id: 'inventory',
    icon: 'bi bi-box-seam',
    label: 'menu.inventory',
    to: `${adminRoot}/inventory`,
    subs: [
      {
        id: 'inventory-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/inventory/settings`,
        subs: [
          {
            icon: 'iconsminds-box-close',
            label: 'menu.store',
            to: `${adminRoot}/inventory/settings/store`,
          },
          {
            icon: 'iconsminds-ruler',
            label: 'menu.measurementUnits',
            to: `${adminRoot}/inventory/settings/measurementUnits`,
          },
          {
            icon: 'bi bi-plus-slash-minus',
            label: 'menu.conversionFactors',
            to: `${adminRoot}/inventory/settings/conversionFactors`,
          },
          {
            icon: 'iconsminds-basket-items',
            label: 'menu.typeProducts',
            to: `${adminRoot}/inventory/settings/typeProducts`,
          },
          {
            icon: 'iconsminds-basket-quantity',
            label: 'menu.productsCatalog',
            to: `${adminRoot}/inventory/settings/productsCatalog`,
          },
          {
            icon: 'iconsminds-box-with-folders',
            label: 'menu.storesProducts',
            to: `${adminRoot}/inventory/settings/storesProducts`,
          },
          {
            icon: 'iconsminds-coins',
            label: 'menu.costsAndPrices',
            to: `${adminRoot}/inventory/settings/costsAndPrices`,
          },
          {
            icon: 'iconsminds-calculator',
            label: 'menu.priceSimulator',
            to: `${adminRoot}/inventory/settings/priceSimulator`,
          }
        ],
      },
      {
        id: 'inventory-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/inventory/process`,
        subs: [
          {
            icon: 'iconsminds-male-female',
            label: 'menu.providers',
            to: `${adminRoot}/inventory/process/providers`,
          },
          {
            icon: 'bi bi-bag-check',
            label: 'menu.purchaseOrders',
            to: `${adminRoot}/inventory/process/purchaseOrders`,
          },
          {
            icon: 'bi bi-cart-check',
            label: 'menu.purchases',
            to: `${adminRoot}/inventory/process/purchases`,
          },
          {
            icon: 'bi bi-clipboard-check',
            label: 'menu.purchaseReceipts',
            to: `${adminRoot}/inventory/process/purchaseReceipts`,
          },
          {
            icon: 'bi bi-arrow-repeat',
            label: 'menu.replenishment',
            to: `${adminRoot}/inventory/process/replenishment`,
          },
          {
            icon: 'bi bi-cart-plus',
            label: 'menu.otherPurchases',
            to: `${adminRoot}/inventory/process/otherPurchases`,
          },
          {
            icon: 'iconsminds-gas-pump',
            label: 'menu.fuelPurchases',
            to: `${adminRoot}/inventory/process/fuelPurchases`,
          },
          {
            icon: 'iconsminds-receipt-4',
            label: 'menu.ticketPurchase',
            to: `${adminRoot}/inventory/process/ticketPurchase`,
          },
          {
            icon: 'simple-icon-docs',
            label: 'menu.creditNotesProv',
            to: `${adminRoot}/inventory/process/creditNotesProv`,
          },
          {
            icon: 'iconsminds-repeat',
            label: 'menu.transferToStores',
            to: `${adminRoot}/inventory/process/transferToStores`,
          },
          {
            icon: 'iconsminds-notepad',
            label: 'menu.requisitions',
            to: `${adminRoot}/inventory/process/requisitions`,
          },
          {
            icon: 'iconsminds-reload-1',
            label: 'menu.refunds',
            to: `${adminRoot}/inventory/process/refunds`,
          },
          {
            icon: 'iconsminds-calculator',
            label: 'menu.inventoryAdjustment',
            to: `${adminRoot}/inventory/process/inventoryAdjustments`,
          },
          {
            icon: 'bi bi-123',
            label: 'menu.changeCode',
            to: `${adminRoot}/inventory/process/changeCode`,
          },
          {
            icon: 'iconsminds-gears',
            label: 'menu.costAdjustment',
            to: `${adminRoot}/inventory/process/costAdjustment`,
          }
        ],
      },
      {
        id: 'inventory-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/inventory/reports`,
        subs: [
          {
            icon: 'simple-icon-chart',
            label: 'menu.purchaseReport',
            to: `${adminRoot}/inventory/reports/purchaseReport`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.purchaseForStore',
            to: `${adminRoot}/inventory/reports/purchaseForStore`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.purchaseForProvider',
            to: `${adminRoot}/inventory/reports/purchaseForProvider`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.expensesServices',
            to: `${adminRoot}/inventory/reports/expensesServices`,
          },
          {
            icon: 'bi bi-bar-chart',
            label: 'menu.inventoryReport',
            to: `${adminRoot}/inventory/reports/inventoryReport`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.purchaseMemo',
            to: `${adminRoot}/inventory/reports/purchaseMemo`,
          },
          {
            icon: 'bi bi-bar-chart',
            label: 'menu.inventoryMemo',
            to: `${adminRoot}/inventory/reports/inventoryMemo`,
          },
          {
            icon: 'iconsminds-checkout-basket',
            label: 'menu.stock',
            to: `${adminRoot}/inventory/process/stock`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.kardexReport',
            to: `${adminRoot}/inventory/reports/kardexReport`,
          }
        ],
      },
    ],
  },
  {
    id: 'accounting',
    icon: 'bi bi-calculator',
    label: 'menu.accounting',
    to: `${adminRoot}/accounting`,
    subs: [
      {
        id: 'accounting-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/accounting/settings`,
        subs: [
          {
            icon: 'bi bi-journal-text',
            label: 'menu.ledgerAccounts',
            to: `${adminRoot}/accounting/settings/ledgerAccounts`,
          },
          // {
          //   icon: 'iconsminds-handshake',
          //   label: 'menu.transactionConcepts',
          //   to: `${adminRoot}/accounting/settings/transactionConcepts`,
          // },
          {
            icon: 'iconsminds-dollar',
            label: 'menu.budgetStructure',
            to: `${adminRoot}/accounting/settings/budgetStructure`,
          },
          {
            icon: 'bi bi-clipboard-data',
            label: 'menu.incomeStatement',
            to: `${adminRoot}/accounting/settings/incomeStatement`,
          },
          {
            icon: 'bi bi-card-heading',
            label: 'menu.recurringItems',
            to: `${adminRoot}/accounting/settings/recurringItems`,
          },
          {
            icon: 'bi bi-lock',
            label: 'menu.lockedAccounts',
            to: `${adminRoot}/accounting/settings/lockedAccounts`,
          },
          {
            icon: 'bi bi-diagram-3',
            label: 'menu.costCenters',
            to: `${adminRoot}/accounting/settings/costCenters`,
          },
        ],
      },
      {
        id: 'accounting-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/accounting/process`,
        subs: [
          {
            icon: 'iconsminds-financial',
            label: 'menu.accountsReceivable',
            to: `${adminRoot}/accounting/process/accountsReceivable`,
          },
          {
            icon: 'iconsminds-coins',
            label: 'menu.accountsToPay',
            to: `${adminRoot}/accounting/process/accountsToPay`,
          },
          {
            icon: 'bi bi-card-list',
            label: 'menu.dailyItems',
            to: `${adminRoot}/accounting/process/dailyItems`,
          },
          {
            icon: 'bi bi-journal',
            label: 'menu.diaryBook',
            to: `${adminRoot}/accounting/process/diaryBook`,
          },
          {
            icon: 'bi bi-journal-bookmark-fill',
            label: 'menu.ledger',
            to: `${adminRoot}/accounting/process/ledger`,
          },
          {
            icon: 'bi bi-hourglass-split',
            label: 'menu.deferrals',
            to: `${adminRoot}/accounting/process/deferrals`,
          },
          {
            icon: 'bi bi-diagram-3',
            label: 'menu.allocations',
            to: `${adminRoot}/accounting/process/allocations`,
          },
          {
            icon: 'bi bi-bank',
            label: 'menu.loans',
            to: `${adminRoot}/accounting/process/loans`,
          },
          {
            icon: 'bi bi-graph-up-arrow',
            label: 'menu.cashFlowProjection',
            to: `${adminRoot}/accounting/process/cashFlowProjection`,
          },
          {
            icon: 'bi bi-pie-chart',
            label: 'menu.budgetPlanning',
            to: `${adminRoot}/accounting/process/budgetPlanning`,
          },
          {
            icon: 'bi bi-clipboard-check',
            label: 'menu.accountReconciliation',
            to: `${adminRoot}/accounting/process/accountReconciliation`,
          },
          {
            icon: 'bi bi-calendar-check',
            label: 'menu.closeChecklist',
            to: `${adminRoot}/accounting/process/closeChecklist`,
          },
          {
            icon: 'bi bi-calendar-event',
            label: 'menu.obligations',
            to: `${adminRoot}/accounting/process/obligations`,
          },
          {
            icon: 'bi bi-chat-left-text',
            label: 'menu.infoRequests',
            to: `${adminRoot}/accounting/process/infoRequests`,
          },
          {
            icon: 'bi bi-cash-coin',
            label: 'menu.cashFlow',
            to: `${adminRoot}/accounting/process/cashFlow`,
          },
          {
            icon: 'bi bi-journal-check',
            label: 'menu.entryBalancing',
            to: `${adminRoot}/accounting/process/entryBalancing`,
          },
          {
            icon: 'bi bi-cash-stack',
            label: 'menu.adminExpenses',
            to: `${adminRoot}/accounting/process/adminExpenses`,
          },
        ],
      },
      {
        id: 'accounting-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/accounting/reports`,
        subs: [
          {
            icon: 'bi bi-hourglass-bottom',
            label: 'menu.deferralsReport',
            to: `${adminRoot}/accounting/reports/deferralsReport`,
          },
          {
            icon: 'iconsminds-check',
            label: 'menu.moduleAudit',
            to: `${adminRoot}/accounting/reports/moduleAudit`,
          },
          {
            icon: 'iconsminds-switch',
            label: 'menu.moduleOpeningClosing',
            to: `${adminRoot}/accounting/reports/moduleOpeningClosing`,
          },
          {
            icon: 'bi bi-journal-check',
            label: 'menu.accountingClosures',
            to: `${adminRoot}/accounting/reports/accountingClosures`,
          },
          {
            icon: 'iconsminds-line-chart-1',
            label: 'menu.accountingReports',
            to: `${adminRoot}/accounting/reports/accountingReports`,
          },
          {
            icon: 'iconsminds-financial',
            label: 'menu.otherReceivableReports',
            to: `${adminRoot}/accounting/reports/otherReceivableReports`,
          },
          {
            icon: 'iconsminds-calendar-4',
            label: 'menu.cxcWeekly',
            to: `${adminRoot}/accounting/reports/cxcWeekly`,
          },
          {
            icon: 'iconsminds-receipt-4',
            label: 'menu.cxcPaymentHistory',
            to: `${adminRoot}/accounting/reports/cxcPaymentHistory`,
          },
          {
            icon: 'iconsminds-magnifi-glass',
            label: 'menu.cxcInvoiceTrace',
            to: `${adminRoot}/accounting/reports/cxcInvoiceTrace`,
          },
          {
            icon: 'iconsminds-statistic',
            label: 'menu.cxcProjection',
            to: `${adminRoot}/accounting/reports/cxcProjection`,
          },
          {
            icon: 'bi bi-hospital',
            label: 'menu.cxcByInsurer',
            to: `${adminRoot}/accounting/reports/cxcByInsurer`,
          },
          {
            icon: 'bi bi-search',
            label: 'menu.cxpInvoiceTrace',
            to: `${adminRoot}/accounting/reports/cxpInvoiceTrace`,
          },
          {
            icon: 'iconsminds-receipt-4',
            label: 'menu.cxpProviderHistory',
            to: `${adminRoot}/accounting/reports/cxpProviderHistory`,
          },
          {
            icon: 'iconsminds-money-bag',
            label: 'menu.cxpCashInvoices',
            to: `${adminRoot}/accounting/reports/cxpCashInvoices`,
          },
          {
            icon: 'iconsminds-coins',
            label: 'menu.cxpPeriodSummary',
            to: `${adminRoot}/accounting/reports/cxpPeriodSummary`,
          },
          {
            icon: 'iconsminds-statistic',
            label: 'menu.cxpProjection',
            to: `${adminRoot}/accounting/reports/cxpProjection`,
          },
          {
            icon: 'iconsminds-bar-chart-4',
            label: 'menu.incomeStatementReport',
            to: `${adminRoot}/accounting/reports/incomeStatementReport`,
          },
          {
            icon: 'iconsminds-bar-chart-4',
            label: 'menu.incomeStatementByCenter',
            to: `${adminRoot}/accounting/reports/incomeStatementByCenter`,
          },
          {
            icon: 'iconsminds-financial',
            label: 'menu.balanceGeneral',
            to: `${adminRoot}/accounting/reports/balanceGeneral`,
          },
          {
            icon: 'iconsminds-scale',
            label: 'menu.trialBalance',
            to: `${adminRoot}/accounting/reports/trialBalance`,
          },
          {
            icon: 'iconsminds-target',
            label: 'menu.budgetExecution',
            to: `${adminRoot}/accounting/reports/budgetExecution`,
          },
          {
            icon: 'iconsminds-receipt-4',
            label: 'menu.cxpPaymentHistory',
            to: `${adminRoot}/accounting/reports/cxpPaymentHistory`,
          }
        ],
      },
    ],
  },
  {
    id: 'projects',
    icon: 'bi bi-clipboard-check',
    label: 'menu.projects',
    to: `${adminRoot}/projects/process/projects`,
    subs: [
      {
        id: 'projects-settings',
        icon: 'simple-icon-settings',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/projects/settings/projectRubros`,
        subs: [
          {
            icon: 'bi bi-tags',
            label: 'menu.projectRubros',
            to: `${adminRoot}/projects/settings/projectRubros`,
          },
        ],
      },
      {
        id: 'projects-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/projects/process/projects`,
        subs: [
          {
            icon: 'bi bi-clipboard-check',
            label: 'menu.projects',
            to: `${adminRoot}/projects/process/projects`,
          },
          {
            icon: 'bi bi-receipt-cutoff',
            label: 'menu.projectEstimates',
            to: `${adminRoot}/projects/process/projectEstimates`,
          },
          {
            icon: 'bi bi-hourglass-split',
            label: 'menu.projectWip',
            to: `${adminRoot}/projects/process/projectWip`,
          },
        ],
      },
      {
        id: 'projects-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/projects/reports/projectReports`,
        subs: [
          {
            icon: 'bi bi-graph-up',
            label: 'menu.projectReports',
            to: `${adminRoot}/projects/reports/projectReports`,
          },
        ],
      },
    ],
  },
  {
    id: 'restaurant',
    icon: 'bi bi-cup-hot',
    label: 'menu.restaurant',
    to: `${adminRoot}/restaurant/process/restaurant`,
    subs: [
      {
        id: 'restaurant-settings',
        icon: 'simple-icon-settings',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/restaurant/settings/restaurantSettings`,
        subs: [
          {
            icon: 'bi bi-cup-hot',
            label: 'menu.restaurantSettings',
            to: `${adminRoot}/restaurant/settings/restaurantSettings`,
          },
        ],
      },
      {
        id: 'restaurant-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/restaurant/process/restaurant`,
        subs: [
          {
            icon: 'bi bi-cup-hot',
            label: 'menu.restaurant',
            to: `${adminRoot}/restaurant/process/restaurant`,
          },
          {
            icon: 'bi bi-display',
            label: 'menu.restaurantKitchen',
            to: `${adminRoot}/restaurant/process/restaurantKitchen`,
          },
        ],
      },
      {
        id: 'restaurant-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/restaurant/reports/restaurantReports`,
        subs: [
          {
            icon: 'simple-icon-cup',
            label: 'menu.restaurantReports',
            to: `${adminRoot}/restaurant/reports/restaurantReports`,
          },
        ],
      },
    ],
  },
  {
    id: 'tax',
    icon: 'bi bi-percent',
    label: 'menu.tax',
    to: `${adminRoot}/taxes`,
    subs: [
      {
        id: 'tax-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/taxes/settings`,
        subs: [
          {
            icon: 'bi bi-calendar2-week',
            label: 'menu.fiscalPeriods',
            to: `${adminRoot}/taxes/settings/fiscalPeriods`,
          },
          {
            icon: 'bi bi-list-ol',
            label: 'menu.typesTaxes',
            to: `${adminRoot}/taxes/settings/typesTaxes`,
          },
          {
            icon: 'bi bi-list-stars',
            label: 'menu.typesRetention',
            to: `${adminRoot}/taxes/settings/typeRetentions`,
          },
          {
            icon: 'bi bi-calendar-check',
            label: 'menu.declarationTypes',
            to: `${adminRoot}/taxes/settings/declarationTypes`,
          },
          {
            icon: 'bi bi-journal-check',
            label: 'menu.fiscalAccounts',
            to: `${adminRoot}/taxes/settings/fiscalAccounts`,
          }
        ],
      },
      {
        id: 'tax-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/taxes/process`,
        subs: [
          {
            icon: 'bi bi-receipt',
            label: 'menu.retentionReceipt',
            to: `${adminRoot}/taxes/process/retentionReceipt`,
          },
          {
            icon: 'bi bi-calendar2-check',
            label: 'menu.declarations',
            to: `${adminRoot}/taxes/process/declarations`,
          }
        ],
      },
      {
        id: 'tax-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/taxes/reports`,
        subs: [
          {
            icon: 'simple-icon-chart',
            label: 'menu.purchaseReport',
            to: `${adminRoot}/taxes/reports/purchaseReport`,
          },
          {
            icon: 'bi bi-bar-chart',
            label: 'menu.salesReport',
            to: `${adminRoot}/taxes/reports/salesReport`,
          },
          {
            icon: 'simple-icon-chart',
            label: 'menu.retentionReport',
            to: `${adminRoot}/taxes/reports/retentionReport`,
          }
        ],
      },
    ],
  },
  {
    id: 'banks',
    icon: 'bi bi-bank',
    label: 'menu.banks',
    to: `${adminRoot}/banks`,
    subs: [
      {
        id: 'banks-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/banks/settings`,
        subs: [
          {
            icon: 'simple-icon-chart',
            label: 'menu.banksAccounts',
            to: `${adminRoot}/banks/settings/banksAccounts`,
          },
          {
            icon: 'bi bi-calendar4-week',
            label: 'menu.scheduling',
            to: `${adminRoot}/banks/settings/scheduling`,
          },
          {
            icon: 'bi bi-tags',
            label: 'menu.expenseCategories',
            to: `${adminRoot}/banks/settings/expenseCategories`,
          }
        ],
      },
      {
        id: 'banks-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/banks/process`,
        subs: [
          {
            icon: 'simple-icon-note',
            label: 'menu.checkRequest',
            to: `${adminRoot}/banks/process/checkRequest`,
          },
          {
            icon: 'bi bi-journal-check',
            label: 'menu.payPromise',
            to: `${adminRoot}/banks/process/payPromise`,
          },
          {
            icon: 'bi bi-wallet2',
            label: 'menu.employeeAdvances',
            to: `${adminRoot}/banks/process/employeeAdvances`,
          },
          {
            icon: 'bi bi-card-text',
            label: 'menu.checks',
            to: `${adminRoot}/banks/process/checks`,
          },
          {
            icon: 'bi bi-arrow-right-square',
            label: 'menu.transfers',
            to: `${adminRoot}/banks/process/transfers`,
          },
          {
            icon: 'bi bi-arrow-left-right',
            label: 'menu.transBetweenAccounts',
            to: `${adminRoot}/banks/process/transBetweenAccounts`,
          },
          {
            icon: 'iconsminds-financial',
            label: 'menu.customerDeposits',
            to: `${adminRoot}/banks/process/customerDeposits`,
          },
          {
            icon: 'bi bi-cash-coin',
            label: 'menu.variousDeposits',
            to: `${adminRoot}/banks/process/variousDeposits`,
          },
          {
            icon: 'iconsminds-dollar',
            label: 'menu.cashWithdrawal',
            to: `${adminRoot}/banks/process/cashWithdrawal`,
          },
          {
            icon: 'simple-icon-docs',
            label: 'menu.debCredNotes',
            to: `${adminRoot}/banks/process/debCredNotes`,
          },
          {
            icon: 'iconsminds-bank',
            label: 'menu.bankStatements',
            to: `${adminRoot}/banks/process/bankStatements`,
          }
        ],
      },
      {
        id: 'banks-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/banks/reports`,
        subs: [
          {
            icon: 'iconsminds-book',
            label: 'menu.banksBook',
            to: `${adminRoot}/banks/reports/banksBook`,
          },
          {
            icon: 'iconsminds-library',
            label: 'menu.bankConciliation',
            to: `${adminRoot}/banks/reports/bankConciliation`,
          },
          {
            icon: 'bi bi-cash',
            label: 'menu.payments',
            to: `${adminRoot}/banks/reports/payments`,
          }
        ],
      },
    ],
  },
  {
    id: 'humanResources',
    icon: 'bi bi-people',
    label: 'menu.humanResources',
    to: `${adminRoot}/humanResources`,
    subs: [
      {
        id: 'humanResources-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/humanResources/settings`,
        subs: [
          // {
          //   icon: 'bi bi-card-list',
          //   label: 'menu.defaultValues',
          //   to: `${adminRoot}/humanResources/settings/defaultValues`,
          // },
          {
            icon: 'bi bi-list-ol',
            label: 'menu.jobpositions',
            to: `${adminRoot}/humanResources/settings/jobpositions`,
          },
          {
            icon: 'bi bi-clock',
            label: 'menu.schedules',
            to: `${adminRoot}/humanResources/settings/schedules`,
          },
          {
            icon: 'bi bi-list-ul',
            label: 'menu.areas',
            to: `${adminRoot}/billing/settings/billingAreas`,
          },
          {
            icon: 'bi bi-calculator',
            label: 'menu.taxCalculation',
            to: `${adminRoot}/humanResources/settings/taxCalculation`,
          },
          {
            icon: 'bi bi-sort-numeric-down',
            label: 'menu.neighborhoodTax',
            to: `${adminRoot}/humanResources/settings/neighborhoodTax`,
          },
          {
            icon: 'bi bi-clock-history',
            label: 'menu.overtime',
            to: `${adminRoot}/humanResources/settings/overtime`,
          },
          {
            icon: 'bi bi-calendar-range',
            label: 'menu.vacations',
            to: `${adminRoot}/humanResources/settings/vacations`,
          },
          {
            icon: 'bi bi-list-nested',
            label: 'menu.faultTypes',
            to: `${adminRoot}/humanResources/settings/faultTypes`,
          },
          // {
          //   icon: 'bi bi-calendar-event',
          //   label: 'menu.biweeklys',
          //   to: `${adminRoot}/humanResources/settings/biweeklys`,
          // },
          {
            icon: 'bi bi-list-ul',
            label: 'menu.humanResources.deductionTypes',
            to: `${adminRoot}/humanResources/settings/deductionTypes`,
          },
          {
            icon: 'bi bi-list-ul',
            label: 'menu.humanResources.deductionDefaults',
            to: `${adminRoot}/humanResources/settings/deductionDefaults`,
          },
          {
            icon: 'bi bi-calendar-week',
            label: 'menu.humanResources.daysTypes',
            to: `${adminRoot}/humanResources/settings/daysTypes`,
          }
        ],
      },
      {
        id: 'humanResources-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/humanResources/process`,
        subs: [
          {
            icon: 'iconsminds-male-female',
            label: 'menu.employees',
            to: `${adminRoot}/humanResources/process/employees`,
          },
          {
            icon: 'bi bi-person-badge',
            label: 'menu.printCarnet',
            to: `${adminRoot}/humanResources/process/printCarnet`,
          },
          {
            icon: 'bi bi-file-earmark-check',
            label: 'menu.permissions',
            to: `${adminRoot}/humanResources/process/permissions`,
          },
          {
            icon: 'bi bi-person-exclamation',
            label: 'menu.absences',
            to: `${adminRoot}/humanResources/process/absences`,
          },
          {
            icon: 'bi bi-calendar4-week',
            label: 'menu.vacations',
            to: `${adminRoot}/humanResources/process/vacations`,
          },
          {
            icon: 'bi bi-clipboard-pulse',
            label: 'menu.accidents',
            to: `${adminRoot}/humanResources/process/accidents`,
          },
          {
            icon: 'bi bi-file-earmark-medical',
            label: 'menu.incapacities',
            to: `${adminRoot}/humanResources/process/incapacities`,
          },
          {
            icon: 'bi bi-exclamation-square',
            label: 'menu.admonitions',
            to: `${adminRoot}/humanResources/process/admonitions`,
          },
          {
            icon: 'bi bi-file-text',
            label: 'menu.meetingNotices',
            to: `${adminRoot}/humanResources/process/meetingNotices`,
          },
          {
            icon: 'bi bi-file-earmark-text',
            label: 'menu.proofWork',
            to: `${adminRoot}/humanResources/process/proofWork`,
          },
          {
            icon: 'bi bi-clipboard-check',
            label: 'menu.projects',
            to: `${adminRoot}/humanResources/process/projects`,
          },
          // {
          //   icon: 'bi bi-file-text',
          //   label: 'menu.dailyReport',
          //   to: `${adminRoot}/humanResources/process/dailyReport`,
          // },
          // {
          //   icon: 'bi bi-cash',
          //   label: 'menu.dailyPayroll',
          //   to: `${adminRoot}/humanResources/process/dailyPayroll`,
          // },
          // {
          //   icon: 'bi bi-currency-dollar',
          //   label: 'menu.seventhDay',
          //   to: `${adminRoot}/humanResources/process/seventhDay`,
          // },
          {
            icon: 'bi bi-plus-circle',
            label: 'menu.incomes',
            to: `${adminRoot}/humanResources/process/incomes`,
          },
          {
            icon: 'bi bi-dash-circle',
            label: 'menu.deductions',
            to: `${adminRoot}/humanResources/process/deductions`,
          },
          {
            icon: 'bi bi-card-heading',
            label: 'menu.paymentPlans',
            to: `${adminRoot}/humanResources/process/paymentPlans`,
          },
          // {
          //   icon: 'bi bi-calendar-check',
          //   label: 'menu.attendanceControl',
          //   to: `${adminRoot}/humanResources/process/attendanceControl`,
          // },
          {
            icon: 'bi bi-cash-stack',
            label: 'menu.resumePayroll',
            to: `${adminRoot}/humanResources/process/resumePayroll`,
          },
          {
            icon: 'bi bi-cash-coin',
            label: 'menu.thirteenthMonth',
            to: `${adminRoot}/humanResources/process/thirteenthMonth`,
          },
          {
            icon: 'bi bi-cash-coin',
            label: 'menu.fourteenthMonth',
            to: `${adminRoot}/humanResources/process/fourteenthMonth`,
          },
          // {
          //   icon: 'bi bi-cash-coin',
          //   label: 'menu.vacationPayroll',
          //   to: `${adminRoot}/humanResources/process/vacationPayroll`,
          // },
          {
            icon: 'bi bi-percent',
            label: 'menu.neighborhoodTaxPayroll',
            to: `${adminRoot}/humanResources/process/neighborhoodTaxPayroll`,
          },
          {
            icon: 'bi bi-calculator',
            label: 'menu.calculationBenefits',
            to: `${adminRoot}/humanResources/process/calculationBenefits`,
          },
          {
            icon: 'bi bi-currency-dollar',
            label: 'menu.paymentBenefits',
            to: `${adminRoot}/humanResources/process/paymentBenefits`,
          },
          // {
          //   icon: 'bi bi-cash-coin',
          //   label: 'menu.biweeklyPayroll',
          //   to: `${adminRoot}/humanResources/process/biweeklyPayroll`,
          // },
          // {
          //   icon: 'bi bi-dash-circle',
          //   label: 'menu.deductionBiweekly',
          //   to: `${adminRoot}/humanResources/process/deductionBiweekly`,
          // }
        ],
      },
      {
        id: 'humanResources-reports',
        icon: 'simple-icon-chart',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/humanResources/reports`,
        subs: [
          {
            icon: 'bi bi-card-checklist',
            label: 'menu.inputOutputs',
            to: `${adminRoot}/humanResources/reports/inputOutputs`,
          },
          {
            icon: 'bi bi-person-check',
            label: 'menu.employeesByCust',
            to: `${adminRoot}/humanResources/reports/employeesByCust`,
          },
          {
            icon: 'bi bi-wallet',
            label: 'menu.salaries',
            to: `${adminRoot}/humanResources/reports/salaries`,
          },
          {
            icon: 'bi bi-calendar4-week',
            label: 'menu.controlVacations',
            to: `${adminRoot}/humanResources/reports/controlVacations`,
          },
          {
            icon: 'bi bi-calendar4-week',
            label: 'menu.generalVacations',
            to: `${adminRoot}/humanResources/reports/generalVacations`,
          },
          {
            icon: 'bi bi-file-earmark-check',
            label: 'menu.controlPermissions',
            to: `${adminRoot}/humanResources/reports/controlPermissions`,
          },
          {
            icon: 'bi bi-person-exclamation',
            label: 'menu.controlAbsences',
            to: `${adminRoot}/humanResources/reports/controlAbsences`,
          },
          {
            icon: 'bi bi-file-earmark-medical',
            label: 'menu.controlIncapacities',
            to: `${adminRoot}/humanResources/reports/controlIncapacities`,
          },
          {
            icon: 'bi bi-card-heading',
            label: 'menu.pendingPayments',
            to: `${adminRoot}/humanResources/reports/pendingPayments`,
          },
          {
            icon: 'bi bi-person-add',
            label: 'menu.newStaff',
            to: `${adminRoot}/humanResources/reports/newStaff`,
          },
          {
            icon: 'bi bi-person-dash',
            label: 'menu.staffDepartures',
            to: `${adminRoot}/humanResources/reports/staffDepartures`,
          },
          {
            icon: 'bi bi-arrow-left-right',
            label: 'menu.projectTransfers',
            to: `${adminRoot}/humanResources/reports/projectTransfers`,
          },
          {
            icon: 'bi bi-cash',
            label: 'menu.biweeklyIncomes',
            to: `${adminRoot}/humanResources/reports/biweeklyIncomes`,
          },
          {
            icon: 'bi bi-cash-stack',
            label: 'menu.paymentsHistory',
            to: `${adminRoot}/humanResources/reports/paymentsHistory`,
          },
          {
            icon: 'bi bi-currency-dollar',
            label: 'menu.pendingBenefits',
            to: `${adminRoot}/humanResources/reports/pendingBenefits`,
          },
          {
            icon: 'bi bi-cake',
            label: 'menu.birthdaysMonth',
            to: `${adminRoot}/humanResources/reports/birthdaysMonth`,
          },
        ],
      },
    ],
  },
  {
    id: 'fixedAssets',
    icon: 'bi bi-building-gear',
    label: 'menu.fixedAssets',
    to: `${adminRoot}/fixedAssets`,
    subs: [
      {
        id: 'fixedAssets-settings',
        icon: 'simple-icon-list',
        label: 'menu.submenu.settings',
        to: `${adminRoot}/fixedAssets/settings`,
        subs: [{
          id: 'fixedAssets-settings-types',
          icon: 'simple-icon-list',
          label: 'menu.fixedAssets.types',
          to: `${adminRoot}/fixedAssets/settings/types`,
        },
        {
          id: 'fixedAssets-settings-resp',
          icon: 'bi bi-person-gear',
          label: 'menu.fixedAssets.responsibles',
          to: `${adminRoot}/fixedAssets/settings/responsibles`,
        }]
      }, {
        id: 'fixedAssets-process',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.process',
        to: `${adminRoot}/fixedAssets/process`,
        subs: [{
          id: 'fixedAssets-process-register',
          icon: 'bi bi-building-gear',
          label: 'menu.fixedAssets.register',
          to: `${adminRoot}/fixedAssets/process/register`,
        }, {
          id: 'fixedAssets-process-assign',
          icon: 'bi bi-building-up',
          label: 'menu.fixedAssets.assign',
          to: `${adminRoot}/fixedAssets/process/assign`,
        }, {
          id: 'fixedAssets-process-depreciationApply',
          icon: 'bi bi-graph-down-arrow',
          label: 'menu.depreciationApply',
          to: `${adminRoot}/fixedAssets/process/depreciationApply`,
        }]
      }, {
        id: 'fixedAssets-reports',
        icon: 'simple-icon-layers',
        label: 'menu.submenu.reports',
        to: `${adminRoot}/fixedAssets/reports`,
      }
    ]
  },
  {
    id: 'settings',
    icon: 'bi bi-sliders2-vertical',
    label: 'menu.settings',
    to: `${adminRoot}/second-menu`,
    // roles: [UserRole.Admin, UserRole.Editor],
    subs: [
      {
        icon: 'iconsminds-files',
        label: 'menu.taxDocuments',
        to: `${adminRoot}/settings/taxDocuments`,
      },
      {
        icon: 'iconsminds-file',
        label: 'menu.internalDocuments',
        to: `${adminRoot}/settings/internalDocuments`,
      },
      {
        icon: 'bi bi-building',
        label: 'menu.companyInformation',
        to: `${adminRoot}/settings/companyInformation`,
      },
      {
        icon: 'iconsminds-coins-2',
        label: 'menu.currency',
        to: `${adminRoot}/settings/currency`,
      },
      {
        icon: 'iconsminds-conference',
        label: 'menu.providerTypes',
        to: `${adminRoot}/settings/providerTypes`,
      },
      {
        icon: 'iconsminds-business-man-woman',
        label: 'menu.customerTypes',
        to: `${adminRoot}/settings/customerTypes`,
      },
      // Intercompañías oculto hasta que se necesite (la pantalla es un cascarón sin funciones): descomentar para mostrarlo de nuevo.
      // {
      //   icon: 'iconsminds-building',
      //   label: 'menu.intercompanies',
      //   to: `${adminRoot}/settings/intercompanies`,
      // },
      {
        icon: 'bi bi-clock-history',
        label: 'menu.changeHistory',
        to: `${adminRoot}/settings/changeHistory`,
      },
      {
        icon: 'bi bi-envelope-paper',
        label: 'menu.emailLog',
        to: `${adminRoot}/settings/emailLog`,
      },
      {
        icon: 'bi bi-alarm',
        label: 'menu.scheduledTasks',
        to: `${adminRoot}/settings/scheduledTasks`,
      },
      {
        icon: 'bi bi-person-badge',
        label: 'menu.roles',
        to: `${adminRoot}/settings/roles`,
      },
      {
        icon: 'bi bi-patch-check',
        label: 'menu.approvalRules',
        to: `${adminRoot}/settings/approvalRules`,
      },
      {
        icon: 'bi bi-person-lines-fill',
        label: 'menu.approvalDelegations',
        to: `${adminRoot}/settings/approvalDelegations`,
      },
      {
        icon: 'simple-icon-people',
        label: 'menu.userAccounts',
        to: `${adminRoot}/settings/userAccounts`,
        subs: [
          {
            icon: 'simple-icon-people',
            label: 'menu.users',
            to: `${adminRoot}/settings/userAccounts/users`,
          },
          {
            icon: 'simple-icon-grid',
            label: 'menu.modules',
            to: `${adminRoot}/settings/userAccounts/modules`,
          }
        ]
      }
    ],
  },
];
export default data;
