/* screens/admin-settings.js - code of screen admin-settings (System Settings: Parameter, Enterprise type and document; the admin API Log page). Screen states: screens/admin-settings.states.js.
   25/11 DEC-303: Settings has exactly TWO sub-pages again, Parameter and Enterprise type and document. Fee Schedule and Document types (+ modal 'rwdt') are removed; fees and penalties are ordinary
   parameters in Parameter groups (e.g. PENALTY_OVERDUE, special purpose 500000 / 1000000). Parameter + Enterprise types pages and modals are restored from patches/zzzzzz-admin-settings-2026-11-11.js (commit e280d81,
   deleted 17/11 by DEC-162) and mirror rcms-web features/master-data; the Parameter table gets a Special purpose column (a plain text field, was tags). Seed = real dev-DB rows (DATA below).
   23/11 stage B6: vSet is ONE definition (replaces the upstream base). The 19/11 removal of the Fee slips menu / view / review modal left no code here. */
// ==== from patches/zzzzzz-admin-settings-2026-11-11.js (restored 25/11; dup helpers: TABS, CREATOR, NAME_MAX, r, match, pill, btn, link, cardHead, emptyBox, fi, tin, FOOT, ok, KEEP, rr) ====
/* Shared patch (both designs): System Settings (admin), first built 11/11 to mirror the real frontend Repo/FE/rcms-web (read-only reference, develop branch).
   Replaces vSet entirely. Sub-menu ids (S.setTab, sidebar sub-items of System Settings, listed in shell/nav.js):
     param    Parameter                       <- features/master-data/ParametersPage + components/ParamGroupList, ParamGroupPanel, ParamGroupHead, ParamItemFilters, ParamItemsTable, ParamGroupModal, ParamItemModal. Default tab.
     enttype  Enterprise type and document    <- EnterpriseTypesPage + EnterpriseTypeList, EnterpriseTypePanel, EnterpriseTypeHead, EnterpriseTypeDocuments(+Table), EnterpriseTypeModal, AddDocumentModal
   API Log (DEC-147: Type column Internal / External; 15/12 DEC-375 filter card + Trace ID / Endpoint columns) is a top-level admin menu item 'apilog', last in the sidebar: go('apilog') / S.view 'apilog' is mapped to view 'set' + S.apilog = true (render / go in shell/render.js);
   vSet temporarily sets S.view = 'apilog' while it builds the shell so that menu row highlights.
   Text: strings come from rcms-web src/i18n/locales/en.json + lo.json (D keys 'rwSet.<json path>'; lo.json itself still has English for masterData.*); the two menu labels are DEC-303 wording; settings.api.type/internal/external are mockup-only (DEC-147).
   Data: DATA.groups / items / types / docs = dev-DB rows (see DATA); DATA.api is mockup-only (8 rows, 5th field type int|ext). The DB has no created_by, so every row counts as created by 'admin' (editable).
   State: S.rwset (re-created in reset() / clearCache()); all edits are in-memory. All CSS is scoped under .rwui (page wrapper .rwset, modals .modal.rwmodal).
   Modal types: rwpg (param group), rwpi (param item), rwconf (confirm only), rwetedit, rwetadd. window.__rcmsRwSet.open(S, kind, a, b) opens one (states file).
   @vars: D, S
   @patches: vSet, vModal, bind
*/
(function () {
  'use strict';
  var I18N = {
  en: {
    "common.cancel": "Cancel",
    "common.close": "Close",
    "common.edit": "Edit",
    "common.errors.required": "Please fill in all fields",
    "common.filters.enterpriseType": "Enterprise type",
    "common.filters.registrationNo": "TIN",
    "common.manage": "Manage",
    "common.retry": "Try again",
    "common.save": "Save",
    "common.search": "Search",
    "common.success": "Success",
    "common.table.activity": "Activity",
    "common.table.amount": "Amount",
    "common.table.date": "Date",
    "common.table.status": "Status",
    "common.table.submittedBy": "Submit by",
    "common.table.time": "Time",
    "common.table.cEnt": "Enterprise",
    "common.clearBtn": "Clear",
    "common.of": "of",
    "common.all": "All",
    "common.noMatch": "No records match these filters",
    "common.noMatchS": "Try different criteria or clear the search",
    "dashboard.onlineNow": "Online now",
    "masterData.enterpriseTypes.title": "Enterprise Types & Documents",
    "masterData.enterpriseTypes.empty": "No enterprise types yet. Add them on the Parameters page first.",
    "masterData.enterpriseTypes.list.title": "Enterprise types",
    "masterData.enterpriseTypes.list.noForm": "No form",
    "masterData.enterpriseTypes.columns.type": "Type",
    "masterData.enterpriseTypes.columns.form": "Form",
    "masterData.enterpriseTypes.columns.docs": "Docs",
    "masterData.enterpriseTypes.columns.status": "Status",
    "masterData.enterpriseTypes.columns.document": "Document",
    "masterData.enterpriseTypes.columns.requirement": "Requirement",
    "masterData.enterpriseTypes.columns.actions": "Actions",
    "masterData.enterpriseTypes.status.notSetUp": "Not set up",
    "masterData.enterpriseTypes.status.active": "Active",
    "masterData.enterpriseTypes.status.inactive": "Inactive",
    "masterData.enterpriseTypes.head.setUp": "Set up",
    "masterData.enterpriseTypes.head.formSummary": "Registration form: {{code}} · {{name}}",
    "masterData.enterpriseTypes.head.noForm": "No registration form yet",
    "masterData.enterpriseTypes.head.inactiveNote": "Hidden from new applications; existing records keep it.",
    "masterData.enterpriseTypes.head.notSetUpAlert": "Set this type up (choose a registration form) before adding documents.",
    "masterData.enterpriseTypes.tabs.NEW": "New registration",
    "masterData.enterpriseTypes.tabs.AMENDMENT": "Amendment",
    "masterData.enterpriseTypes.tabs.CAPITAL_INCREASE": "Capital increase",
    "masterData.enterpriseTypes.tabs.DISSOLUTION": "Dissolution",
    "masterData.enterpriseTypes.documents.add": "+ Add document",
    "masterData.enterpriseTypes.documents.mandatory": "Mandatory",
    "masterData.enterpriseTypes.documents.optional": "Optional",
    "masterData.enterpriseTypes.documents.remove": "Remove",
    "masterData.enterpriseTypes.documents.removeFor": "Remove {{name}}",
    "masterData.enterpriseTypes.documents.requirementFor": "Requirement for {{name}}",
    "masterData.enterpriseTypes.documents.discontinued": "Inactive in Parameters",
    "masterData.enterpriseTypes.documents.emptyTab": "No documents required for {{application}} yet",
    "masterData.enterpriseTypes.documents.removeTitle": "Remove {{name}}?",
    "masterData.enterpriseTypes.documents.removeBody": "Applicants of {{type}} won't be asked for it on {{application}} any more.",
    "masterData.enterpriseTypes.modal.setUpTitle": "Set up {{code}}",
    "masterData.enterpriseTypes.modal.editTitle": "Edit {{code}}",
    "masterData.enterpriseTypes.modal.code": "Code",
    "masterData.enterpriseTypes.modal.names": "Name",
    "masterData.enterpriseTypes.modal.namesHint": "Names and order are edited on the Parameters page.",
    "masterData.enterpriseTypes.modal.formCode": "Registration form",
    "masterData.enterpriseTypes.modal.formPlaceholder": "Select a registration form",
    "masterData.enterpriseTypes.modal.formLoadFailed": "Couldn't load forms.",
    "masterData.enterpriseTypes.modal.formRequired": "Choose a registration form",
    "masterData.enterpriseTypes.modal.status": "Status",
    "masterData.enterpriseTypes.modal.deactivateTitle": "Deactivate {{code}}?",
    "masterData.enterpriseTypes.modal.deactivateBody": "It will be hidden from new applications; existing records keep it.",
    "masterData.enterpriseTypes.modal.deactivate": "Deactivate",
    "masterData.enterpriseTypes.addModal.title": "Add document",
    "masterData.enterpriseTypes.addModal.subtitle": "{{type}} · {{application}}. Pick from Document types.",
    "masterData.enterpriseTypes.addModal.search": "Search by code or name",
    "masterData.enterpriseTypes.addModal.noMatch": "No documents match",
    "masterData.enterpriseTypes.addModal.loadFailed": "Couldn't load document types.",
    "masterData.enterpriseTypes.addModal.allListed": "Every document type is already listed",
    "masterData.enterpriseTypes.addModal.selectHint": "Select one or more documents",
    "masterData.enterpriseTypes.addModal.selected_one": "{{count}} selected",
    "masterData.enterpriseTypes.addModal.selected_other": "{{count}} selected",
    "masterData.enterpriseTypes.addModal.ok": "Add",
    "masterData.enterpriseTypes.addModal.mandatoryFor": "Mandatory: {{name}}",
    "masterData.enterpriseTypes.messages.saved": "Enterprise type saved",
    "masterData.enterpriseTypes.messages.requirementUpdated": "Requirement updated",
    "masterData.enterpriseTypes.messages.documentRemoved": "Document removed",
    "masterData.enterpriseTypes.messages.documentsAdded_one": "{{count}} document added",
    "masterData.enterpriseTypes.messages.documentsAdded_other": "{{count}} documents added",
    "masterData.enterpriseTypes.errors.notSetUp": "Save this type first, then add documents.",
    "masterData.enterpriseTypes.errors.documentDuplicate": "This document is already required for this application type.",
    "masterData.enterpriseTypes.errors.documentTypeNotFound": "This document type was discontinued or removed in Parameters.",
    "masterData.enterpriseTypes.errors.formNotFound": "This form was discontinued or removed in Parameters.",
    "masterData.enterpriseTypes.errors.requirementNotFound": "This document requirement no longer exists. Refresh and try again.",
    "masterData.enterpriseTypes.errors.typeNotFound": "This enterprise type no longer exists.",
    "masterData.params.groups.title": "Parameter groups",
    "masterData.params.groups.search": "Search groups",
    "masterData.params.groups.noMatch": "No groups match",
    "masterData.params.groups.noGroups": "No parameter groups yet",
    "masterData.params.groups.systemGroup": "System group",
    "masterData.params.groups.newGroup": "+ New group",
    "masterData.params.head.system": "System",
    "masterData.params.head.createdBy": "Created by {{name}}",
    "masterData.params.head.itemCount_one": "{{count}} item",
    "masterData.params.head.itemCount_other": "{{count}} items",
    "masterData.params.head.editGroup": "Edit group",
    "masterData.params.head.addItem": "+ Add item",
    "masterData.params.head.systemNoteTitle": "System group",
    "masterData.params.head.systemNoteBody": "— created by SYSTEM. Its code can't change and it can't be deleted.",
    "masterData.params.filters.search": "Search code or name",
    "masterData.params.columns.order": "#",
    "masterData.params.columns.code": "Code",
    "masterData.params.columns.nameLo": "Name (Lao)",
    "masterData.params.columns.nameEn": "Name (English)",
    "masterData.params.columns.specialPurpose": "Special purpose",
    "masterData.params.columns.status": "Status",
    "masterData.params.columns.createdBy": "Created by",
    "masterData.params.columns.actions": "Actions",
    "masterData.params.empty.noItems": "No items in this group yet",
    "masterData.params.messages.itemSaved": "Item saved",
    "masterData.params.messages.groupSaved": "Group saved",
    "masterData.params.messages.groupDeleted": "Group deleted",
    "masterData.params.messages.itemDiscontinued": "Item discontinued",
    "masterData.params.messages.itemRestored": "Item restored",
    "masterData.params.errors.required": "This field is required",
    "masterData.params.errors.codeFormat": "Use upper case letters, digits and underscores only (up to 50 characters)",
    "masterData.params.errors.nameTooLong": "Must be 255 characters or fewer",
    "masterData.params.errors.specialPurposeTooLong": "Must be 255 characters or fewer",
    "masterData.params.errors.sortOrderMin": "Sort order must be 0 or more",
    "masterData.params.errors.invalid": "This value is not valid",
    "masterData.params.errors.codeTaken": "This code is already used in this group, possibly by a discontinued item. Restore that item instead of adding a new one.",
    "masterData.params.errors.systemNamesOnly": "Only the names of a SYSTEM item can be changed",
    "masterData.params.errors.systemUndeletable": "A SYSTEM item can't be discontinued",
    "masterData.params.errors.itemNotFound": "This item no longer exists. Refresh the page",
    "masterData.params.itemModal.addTitle": "Add item",
    "masterData.params.itemModal.editTitle": "Edit item",
    "masterData.params.itemModal.group": "Group",
    "masterData.params.itemModal.code": "Code",
    "masterData.params.itemModal.codeHintNew": "Saved in upper case. It can't be changed later.",
    "masterData.params.itemModal.codeHintEdit": "Code can't change after creation — other tables reference it by code",
    "masterData.params.itemModal.codeRequired": "Code is required",
    "masterData.params.itemModal.codeDuplicate": "This code already exists in {{group}}",
    "masterData.params.itemModal.nameLo": "Name (Lao)",
    "masterData.params.itemModal.nameLoPlaceholder": "ຊື່ພາສາລາວ",
    "masterData.params.itemModal.nameLoHint": "Shown to Lao users",
    "masterData.params.itemModal.nameLoRequired": "Lao name is required",
    "masterData.params.itemModal.nameEn": "Name (English)",
    "masterData.params.itemModal.nameEnRequired": "English name is required",
    "masterData.params.itemModal.sortOrder": "Sort order",
    "masterData.params.itemModal.sortOrderSystem": "Fixed for SYSTEM items",
    "masterData.params.itemModal.specialPurpose": "Special purpose",
    "masterData.params.itemModal.specialPurposeHint": "Optional text the apps read, e.g. MANDATORY or 500000",
    "masterData.params.itemModal.specialPurposeSystem": "Set by the system; can't be changed",
    "masterData.params.itemModal.discontinue": "Discontinue item",
    "masterData.params.itemModal.discontinueTitle": "Discontinue item {{code}}?",
    "masterData.params.itemModal.discontinueBody": "The item stays in the list as discontinued and can be restored later. Its code can't be used for a new item.",
    "masterData.params.itemModal.codeDiscontinued": "This code belongs to a discontinued item in {{group}}. Restore that item instead of adding a new one.",
    "masterData.params.groupModal.newTitle": "New group",
    "masterData.params.groupModal.editTitle": "Edit group",
    "masterData.params.groupModal.code": "Group code",
    "masterData.params.groupModal.codeHintNew": "Upper case letters, digits and underscores",
    "masterData.params.groupModal.codeHintEdit": "Can't change after creation",
    "masterData.params.groupModal.codeHintSystem": "System group codes are referenced by other tables and can't change",
    "masterData.params.groupModal.codeRequired": "Group code is required",
    "masterData.params.groupModal.codeDuplicate": "This group code already exists",
    "masterData.params.groupModal.delete": "Delete group",
    "masterData.params.groupModal.deleteTitle": "Delete group {{code}}?",
    "masterData.params.groupModal.deleteBody": "This group has no items. It will be removed from the list.",
    "masterData.params.status.all": "All",
    "masterData.params.status.inUse": "In use",
    "masterData.params.status.discontinued": "Discontinued",
    "masterData.params.actions.restore": "Restore",
    "masterData.params.actions.restoreTitle": "Restore item {{code}}?",
    "masterData.params.actions.restoreBody": "The item goes back into use.",
    "nav.subItems.parameters": "Parameter",
    "nav.subItems.apiLog": "API Log",
    "nav.subItems.enterpriseTypes": "Enterprise type and document",
    "settings.api.destination": "Destination",
    "settings.api.duration": "Duration",
    "settings.api.type": "Type",
    "settings.api.internal": "Internal",
    "settings.api.external": "External",
    "settings.api.note": "This page exists only so administrators can confirm whether external syncs succeeded",
    "settings.tabs.apiLog": "API Log",
    "settings.title": "System Settings"
  },
  lo: {
    "common.cancel": "ຍົກເລີກ",
    "common.close": "ປິດ",
    "common.edit": "ແກ້ໄຂ",
    "common.errors.required": "ກະລຸນາໃສ່ຂໍ້ມູນໃຫ້ຄົບ",
    "common.filters.enterpriseType": "ປະເພດວິສາຫະກິດ",
    "common.filters.registrationNo": "TIN",
    "common.manage": "ຈັດການ",
    "common.retry": "ລອງໃໝ່",
    "common.save": "ບັນທຶກ",
    "common.search": "ຄົ້ນຫາ",
    "common.success": "ສຳເລັດ",
    "common.table.activity": "ລາຍການ",
    "common.table.amount": "ຈຳນວນ",
    "common.table.date": "ວັນທີ",
    "common.table.status": "ສະຖານະ",
    "common.table.submittedBy": "ຜູ້ສົ່ງເລື່ອງ",
    "common.table.time": "ເວລາ",
    "common.table.cEnt": "ວິສາຫະກິດ",
    "common.clearBtn": "ລ້າງ",
    "common.of": "ຈາກ",
    "common.all": "ທັງໝົດ",
    "common.noMatch": "ບໍ່ມີລາຍການທີ່ກົງກັບເງື່ອນໄຂ",
    "common.noMatchS": "ລອງປ່ຽນເງື່ອນໄຂ ຫຼື ລ້າງຄ່າຄົ້ນຫາ",
    "dashboard.onlineNow": "ອອນລາຍຕອນນີ້",
    "masterData.enterpriseTypes.title": "Enterprise Types & Documents",
    "masterData.enterpriseTypes.empty": "No enterprise types yet. Add them on the Parameters page first.",
    "masterData.enterpriseTypes.list.title": "Enterprise types",
    "masterData.enterpriseTypes.list.noForm": "No form",
    "masterData.enterpriseTypes.columns.type": "Type",
    "masterData.enterpriseTypes.columns.form": "Form",
    "masterData.enterpriseTypes.columns.docs": "Docs",
    "masterData.enterpriseTypes.columns.status": "Status",
    "masterData.enterpriseTypes.columns.document": "Document",
    "masterData.enterpriseTypes.columns.requirement": "Requirement",
    "masterData.enterpriseTypes.columns.actions": "Actions",
    "masterData.enterpriseTypes.status.notSetUp": "Not set up",
    "masterData.enterpriseTypes.status.active": "Active",
    "masterData.enterpriseTypes.status.inactive": "Inactive",
    "masterData.enterpriseTypes.head.setUp": "Set up",
    "masterData.enterpriseTypes.head.formSummary": "Registration form: {{code}} · {{name}}",
    "masterData.enterpriseTypes.head.noForm": "No registration form yet",
    "masterData.enterpriseTypes.head.inactiveNote": "Hidden from new applications; existing records keep it.",
    "masterData.enterpriseTypes.head.notSetUpAlert": "Set this type up (choose a registration form) before adding documents.",
    "masterData.enterpriseTypes.tabs.NEW": "New registration",
    "masterData.enterpriseTypes.tabs.AMENDMENT": "Amendment",
    "masterData.enterpriseTypes.tabs.CAPITAL_INCREASE": "Capital increase",
    "masterData.enterpriseTypes.tabs.DISSOLUTION": "Dissolution",
    "masterData.enterpriseTypes.documents.add": "+ Add document",
    "masterData.enterpriseTypes.documents.mandatory": "Mandatory",
    "masterData.enterpriseTypes.documents.optional": "Optional",
    "masterData.enterpriseTypes.documents.remove": "Remove",
    "masterData.enterpriseTypes.documents.removeFor": "Remove {{name}}",
    "masterData.enterpriseTypes.documents.requirementFor": "Requirement for {{name}}",
    "masterData.enterpriseTypes.documents.discontinued": "Inactive in Parameters",
    "masterData.enterpriseTypes.documents.emptyTab": "No documents required for {{application}} yet",
    "masterData.enterpriseTypes.documents.removeTitle": "Remove {{name}}?",
    "masterData.enterpriseTypes.documents.removeBody": "Applicants of {{type}} won't be asked for it on {{application}} any more.",
    "masterData.enterpriseTypes.modal.setUpTitle": "Set up {{code}}",
    "masterData.enterpriseTypes.modal.editTitle": "Edit {{code}}",
    "masterData.enterpriseTypes.modal.code": "Code",
    "masterData.enterpriseTypes.modal.names": "Name",
    "masterData.enterpriseTypes.modal.namesHint": "Names and order are edited on the Parameters page.",
    "masterData.enterpriseTypes.modal.formCode": "Registration form",
    "masterData.enterpriseTypes.modal.formPlaceholder": "Select a registration form",
    "masterData.enterpriseTypes.modal.formLoadFailed": "Couldn't load forms.",
    "masterData.enterpriseTypes.modal.formRequired": "Choose a registration form",
    "masterData.enterpriseTypes.modal.status": "Status",
    "masterData.enterpriseTypes.modal.deactivateTitle": "Deactivate {{code}}?",
    "masterData.enterpriseTypes.modal.deactivateBody": "It will be hidden from new applications; existing records keep it.",
    "masterData.enterpriseTypes.modal.deactivate": "Deactivate",
    "masterData.enterpriseTypes.addModal.title": "Add document",
    "masterData.enterpriseTypes.addModal.subtitle": "{{type}} · {{application}}. Pick from Document types.",
    "masterData.enterpriseTypes.addModal.search": "Search by code or name",
    "masterData.enterpriseTypes.addModal.noMatch": "No documents match",
    "masterData.enterpriseTypes.addModal.loadFailed": "Couldn't load document types.",
    "masterData.enterpriseTypes.addModal.allListed": "Every document type is already listed",
    "masterData.enterpriseTypes.addModal.selectHint": "Select one or more documents",
    "masterData.enterpriseTypes.addModal.selected_one": "{{count}} selected",
    "masterData.enterpriseTypes.addModal.selected_other": "{{count}} selected",
    "masterData.enterpriseTypes.addModal.ok": "Add",
    "masterData.enterpriseTypes.addModal.mandatoryFor": "Mandatory: {{name}}",
    "masterData.enterpriseTypes.messages.saved": "Enterprise type saved",
    "masterData.enterpriseTypes.messages.requirementUpdated": "Requirement updated",
    "masterData.enterpriseTypes.messages.documentRemoved": "Document removed",
    "masterData.enterpriseTypes.messages.documentsAdded_one": "{{count}} document added",
    "masterData.enterpriseTypes.messages.documentsAdded_other": "{{count}} documents added",
    "masterData.enterpriseTypes.errors.notSetUp": "Save this type first, then add documents.",
    "masterData.enterpriseTypes.errors.documentDuplicate": "This document is already required for this application type.",
    "masterData.enterpriseTypes.errors.documentTypeNotFound": "This document type was discontinued or removed in Parameters.",
    "masterData.enterpriseTypes.errors.formNotFound": "This form was discontinued or removed in Parameters.",
    "masterData.enterpriseTypes.errors.requirementNotFound": "This document requirement no longer exists. Refresh and try again.",
    "masterData.enterpriseTypes.errors.typeNotFound": "This enterprise type no longer exists.",
    "masterData.params.groups.title": "Parameter groups",
    "masterData.params.groups.search": "Search groups",
    "masterData.params.groups.noMatch": "No groups match",
    "masterData.params.groups.noGroups": "No parameter groups yet",
    "masterData.params.groups.systemGroup": "System group",
    "masterData.params.groups.newGroup": "+ New group",
    "masterData.params.head.system": "System",
    "masterData.params.head.createdBy": "Created by {{name}}",
    "masterData.params.head.itemCount_one": "{{count}} item",
    "masterData.params.head.itemCount_other": "{{count}} items",
    "masterData.params.head.editGroup": "Edit group",
    "masterData.params.head.addItem": "+ Add item",
    "masterData.params.head.systemNoteTitle": "System group",
    "masterData.params.head.systemNoteBody": "— created by SYSTEM. Its code can't change and it can't be deleted.",
    "masterData.params.filters.search": "Search code or name",
    "masterData.params.columns.order": "#",
    "masterData.params.columns.code": "Code",
    "masterData.params.columns.nameLo": "Name (Lao)",
    "masterData.params.columns.nameEn": "Name (English)",
    "masterData.params.columns.specialPurpose": "Special purpose",
    "masterData.params.columns.status": "Status",
    "masterData.params.columns.createdBy": "Created by",
    "masterData.params.columns.actions": "Actions",
    "masterData.params.empty.noItems": "No items in this group yet",
    "masterData.params.messages.itemSaved": "Item saved",
    "masterData.params.messages.groupSaved": "Group saved",
    "masterData.params.messages.groupDeleted": "Group deleted",
    "masterData.params.messages.itemDiscontinued": "Item discontinued",
    "masterData.params.messages.itemRestored": "Item restored",
    "masterData.params.errors.required": "This field is required",
    "masterData.params.errors.codeFormat": "Use upper case letters, digits and underscores only (up to 50 characters)",
    "masterData.params.errors.nameTooLong": "Must be 255 characters or fewer",
    "masterData.params.errors.specialPurposeTooLong": "Must be 255 characters or fewer",
    "masterData.params.errors.sortOrderMin": "Sort order must be 0 or more",
    "masterData.params.errors.invalid": "This value is not valid",
    "masterData.params.errors.codeTaken": "This code is already used in this group, possibly by a discontinued item. Restore that item instead of adding a new one.",
    "masterData.params.errors.systemNamesOnly": "Only the names of a SYSTEM item can be changed",
    "masterData.params.errors.systemUndeletable": "A SYSTEM item can't be discontinued",
    "masterData.params.errors.itemNotFound": "This item no longer exists. Refresh the page",
    "masterData.params.itemModal.addTitle": "Add item",
    "masterData.params.itemModal.editTitle": "Edit item",
    "masterData.params.itemModal.group": "Group",
    "masterData.params.itemModal.code": "Code",
    "masterData.params.itemModal.codeHintNew": "Saved in upper case. It can't be changed later.",
    "masterData.params.itemModal.codeHintEdit": "Code can't change after creation — other tables reference it by code",
    "masterData.params.itemModal.codeRequired": "Code is required",
    "masterData.params.itemModal.codeDuplicate": "This code already exists in {{group}}",
    "masterData.params.itemModal.nameLo": "Name (Lao)",
    "masterData.params.itemModal.nameLoPlaceholder": "ຊື່ພາສາລາວ",
    "masterData.params.itemModal.nameLoHint": "Shown to Lao users",
    "masterData.params.itemModal.nameLoRequired": "Lao name is required",
    "masterData.params.itemModal.nameEn": "Name (English)",
    "masterData.params.itemModal.nameEnRequired": "English name is required",
    "masterData.params.itemModal.sortOrder": "Sort order",
    "masterData.params.itemModal.sortOrderSystem": "Fixed for SYSTEM items",
    "masterData.params.itemModal.specialPurpose": "Special purpose",
    "masterData.params.itemModal.specialPurposeHint": "Optional text the apps read, e.g. MANDATORY or 500000",
    "masterData.params.itemModal.specialPurposeSystem": "Set by the system; can't be changed",
    "masterData.params.itemModal.discontinue": "Discontinue item",
    "masterData.params.itemModal.discontinueTitle": "Discontinue item {{code}}?",
    "masterData.params.itemModal.discontinueBody": "The item stays in the list as discontinued and can be restored later. Its code can't be used for a new item.",
    "masterData.params.itemModal.codeDiscontinued": "This code belongs to a discontinued item in {{group}}. Restore that item instead of adding a new one.",
    "masterData.params.groupModal.newTitle": "New group",
    "masterData.params.groupModal.editTitle": "Edit group",
    "masterData.params.groupModal.code": "Group code",
    "masterData.params.groupModal.codeHintNew": "Upper case letters, digits and underscores",
    "masterData.params.groupModal.codeHintEdit": "Can't change after creation",
    "masterData.params.groupModal.codeHintSystem": "System group codes are referenced by other tables and can't change",
    "masterData.params.groupModal.codeRequired": "Group code is required",
    "masterData.params.groupModal.codeDuplicate": "This group code already exists",
    "masterData.params.groupModal.delete": "Delete group",
    "masterData.params.groupModal.deleteTitle": "Delete group {{code}}?",
    "masterData.params.groupModal.deleteBody": "This group has no items. It will be removed from the list.",
    "masterData.params.status.all": "All",
    "masterData.params.status.inUse": "In use",
    "masterData.params.status.discontinued": "Discontinued",
    "masterData.params.actions.restore": "Restore",
    "masterData.params.actions.restoreTitle": "Restore item {{code}}?",
    "masterData.params.actions.restoreBody": "The item goes back into use.",
    "nav.subItems.parameters": "Parameter",
    "nav.subItems.apiLog": "API Log",
    "nav.subItems.enterpriseTypes": "Enterprise type and document",
    "settings.api.destination": "ປາຍທາງ",
    "settings.api.duration": "ເວລາທີ່ໃຊ້",
    "settings.api.type": "ປະເພດ",
    "settings.api.internal": "ພາຍໃນ",
    "settings.api.external": "ພາຍນອກ",
    "settings.api.note": "ໜ້ານີ້ໃຫ້ຜູ້ດູແລລະບົບກວດສອບການ sync ກັບລະບົບພາຍນອກເທົ່ານັ້ນ",
    "settings.tabs.apiLog": "API Log",
    "settings.title": "ຕັ້ງຄ່າລະບົບ"
  }
};
  var DATA = {
   // 25/11 DEC-303: real dev-DB rows (rcms_db, read 25/11). group [code, nameEn, nameLo]; item [group, code, nameEn, nameLo, sortOrder, specialPurpose, isDeleted]
  groups: [
    ["ASSET_TYPE","Capital asset type",""],
    ["BANK","Bank",""],
    ["CAPITAL_BUILDING_DOCUMENT","Building capital documents",""],
    ["CAPITAL_CASH_DOCUMENT","Cash capital documents",""],
    ["CAPITAL_LABOUR_DOCUMENT","Labour capital documents",""],
    ["CAPITAL_LAND_DOCUMENT","Land capital documents",""],
    ["CAPITAL_MACHINE_DOCUMENT","Machine capital documents",""],
    ["CAPITAL_REQUEST_DOCUMENT","Capital request documents",""],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","Capital request form templates",""],
    ["CAPITAL_STATUS","Capital workflow status",""],
    ["CAPITAL_TYPE","Capital type",""],
    ["CAPITAL_VEHICLE_DOCUMENT","Vehicle capital documents",""],
    ["DOCUMENT_TYPE","Document type","ປະເພດເອກະສານ"],
    ["ENTERPRISE_TYPE","Enterprise type",""],
    ["FORM","Form","ແບບຟອມ"],
    ["INVOICE_ITEM_TYPE","Invoice item type",""],
    ["INVOICE_STATUS","Invoice status",""],
    ["INVOICE_TYPE","Invoice type",""],
    ["PAID_STATUS","Capital paid status",""],
    ["PAYMENT_TYPE","Capital payment type",""],
    ["PENALTY_OVERDUE","Capital overdue penalty",""],
    ["SKILL_TYPE","Skill type",""],
    ["VALUATION_FIRM","Valuation firm",""]
  ],
  items: [
    ["ASSET_TYPE","LAND","Land","ທີ່ດິນ",1,"",0],
    ["ASSET_TYPE","BUILDING","Building","ອາຄານ",2,"",0],
    ["ASSET_TYPE","VEHICLE","Vehicle","ລົດ",3,"",0],
    ["ASSET_TYPE","MACHINE","Machine","ເຄື່ອງຈັກ",4,"",0],
    ["BANK","APB","APB","APB",1,"",0],
    ["BANK","BCEL","BCEL","BCEL",2,"",0],
    ["BANK","LDB","LDB","LDB",3,"",0],
    ["BANK","JDB","JDB","JDB",4,"",0],
    ["BANK","STB","STB","STB",5,"",0],
    ["CAPITAL_BUILDING_DOCUMENT","OWNERSHIP_TRANSFER","Ownership Transfer Document","ໃບໂອນມອບກຳມະສິດ",1,"MANDATORY",0],
    ["CAPITAL_BUILDING_DOCUMENT","SALE_PURCHASE_AGREEMENT","Sale and purchase agreement","",2,"",1],
    ["CAPITAL_BUILDING_DOCUMENT","VALUATION_REPORT","Valuation Report","ໃບປະເມີນລາຄາ",2,"",0],
    ["CAPITAL_BUILDING_DOCUMENT","BUILDING_OWNERSHIP","Building ownership document","",3,"",1],
    ["CAPITAL_BUILDING_DOCUMENT","TITLE_DEED","Land Title Document for the Building Site","ໃບຕາດິນ ຫຼື ເອກະສານສິດນຳໃຊ້ທີ່ດິນ ບ່ອນຕັ້ງສິ່ງປຸກສ້າງ",3,"",0],
    ["CAPITAL_BUILDING_DOCUMENT","ASSET_PHOTO","Asset photos","ຮູບຖ່າຍຊັບສິນ",4,"",1],
    ["CAPITAL_BUILDING_DOCUMENT","CONSTRUCTION_PERMIT","Permit to Construct a Building Structure","ໃບອະນຸຍາດປຸກສ້າງ",4,"",0],
    ["CAPITAL_BUILDING_DOCUMENT","OTHER","Other","ອື່ນໆ",5,"",0],
    ["CAPITAL_CASH_DOCUMENT","BANK_STATEMENT","Bank Statement","ສຳເນົາ ເອກະສານຢັ້ງຢືນຖານະການເງິນຂອງວິສາຫະກິດຈາກທະນາຄານທຸລະກິດ",1,"MANDATORY",0],
    ["CAPITAL_CASH_DOCUMENT","TRANSFER_SLIP","Transfer slip","ສະລິບໂອນ",1,"",1],
    ["CAPITAL_CASH_DOCUMENT","BOL_CAPITAL_IMPORT_CONFIRMATION","Certificate of Capital Importation","ສຳເນົາ ໜັງສືຢັ້ງຢືນການນຳເຂົ້າທຶນຈາກຕ່າງປະເທດ ຈາກທະນາຄານແຫ່ງ ສປປ ລາວ",2,"",0],
    ["CAPITAL_CASH_DOCUMENT","BOL_LETTER","Copy of a Letter from the Bank of the Lao PDR","ສຳເນົາ ໜັງສືຈາກທະນາຄານແຫ່ງ ສປປ ລາວ",3,"",0],
    ["CAPITAL_CASH_DOCUMENT","OTHER","Other","ອື່ນໆ",4,"",0],
    ["CAPITAL_LABOUR_DOCUMENT","LABOUR_AGREEMENT","Labour contribution agreement","",1,"",1],
    ["CAPITAL_LABOUR_DOCUMENT","PARTNERSHIP_AGREEMENT","Partnership Establishment Agreement","ສັນຍາຈັດຕັ້ງຮຸ້ນສ່ວນ",1,"MANDATORY",0],
    ["CAPITAL_LABOUR_DOCUMENT","CONTRIBUTOR_ID","ID / Passport copy","",2,"",1],
    ["CAPITAL_LABOUR_DOCUMENT","OTHER","Other","ອື່ນໆ",2,"",0],
    ["CAPITAL_LABOUR_DOCUMENT","CV_QUALIFICATION","CV / qualification certificate","",3,"",1],
    ["CAPITAL_LAND_DOCUMENT","TITLE_DEED","Land Title Deed (Front/Back) / Land-Use Permit","ໃບຕາດິນ",1,"MANDATORY",0],
    ["CAPITAL_LAND_DOCUMENT","CADASTRAL_MAP","Cadastral Map","ແຜນທີລະວາງ",2,"",0],
    ["CAPITAL_LAND_DOCUMENT","SALE_PURCHASE_AGREEMENT","Sale and purchase agreement","",2,"",1],
    ["CAPITAL_LAND_DOCUMENT","ASSET_PHOTO","Asset photos","ຮູບຖ່າຍຊັບສິນ",3,"",1],
    ["CAPITAL_LAND_DOCUMENT","OWNERSHIP_TRANSFER","Ownership Transfer Document","ໃບໂອນມອບກຳມະສິດ",3,"",0],
    ["CAPITAL_LAND_DOCUMENT","ENCUMBRANCE_FREE_CERTIFICATE","Mortgage-Free Certificate","ໃບຢັ້ງຢືນບໍ່ມີພັນທະຈຳນອງ / ປອດພັນທະ",4,"MANDATORY",0],
    ["CAPITAL_LAND_DOCUMENT","OTHER","Other","ອື່ນໆ",5,"",0],
    ["CAPITAL_LAND_DOCUMENT","VALUATION_REPORT","Valuation report","ລາຍງານການປະເມີນ",6,"",0],
    ["CAPITAL_MACHINE_DOCUMENT","RECEIPT","Copy of receipt","",1,"MANDATORY",0],
    ["CAPITAL_MACHINE_DOCUMENT","LICENCE","Copy of licence","",2,"",0],
    ["CAPITAL_MACHINE_DOCUMENT","ASSET_PHOTO","Asset photos","ຮູບຖ່າຍຊັບສິນ",3,"",0],
    ["CAPITAL_MACHINE_DOCUMENT","OTHER","Other documents","",4,"",0],
    ["CAPITAL_MACHINE_DOCUMENT","VALUATION_REPORT","Valuation report","ລາຍງານການປະເມີນ",5,"",0],
    ["CAPITAL_REQUEST_DOCUMENT","CAPITAL_PAYMENT_NOTIFICATION_FORM","Capital payment notification form","ແບບຟອມແຈ້ງຊຳລະທຶນ",1,"MANDATORY",0],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","IND_ENT","Registered Capital Contribution Notification Application (Individual enterprise)","ຄຳຮ້ອງແຈ້ງປະກອບທຶນຈົດທະບຽນ (ວິສາຫະກິດສ່ວນບຸກຄົນ)",1,"FILE_PATH=https://minio.prior-dev.app/rcms/public/capital-request-form-template/request-form-individual.docx",0],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","LIM_COMP","Registered Capital Contribution Notification Application (Limited company)","ຄຳຮ້ອງແຈ້ງປະກອບທຶນຈົດທະບຽນ (ບໍລິສັດຈໍາກັດ)",2,"FILE_PATH=https://minio.prior-dev.app/rcms/public/capital-request-form-template/request-form-limited-company.docx",0],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","SLIM_COMP","Registered Capital Contribution Notification Application (Single-member limited company)","ຄຳຮ້ອງແຈ້ງປະກອບທຶນຈົດທະບຽນ (ບໍລິສັດຈໍາກັດຜູ້ດຽວ)",3,"FILE_PATH=https://minio.prior-dev.app/rcms/public/capital-request-form-template/request-form-sole-limited-company.docx",0],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","PUB_COMP","Registered Capital Contribution Notification Application (Public company)","ຄຳຮ້ອງແຈ້ງປະກອບທຶນຈົດທະບຽນ (ບໍລິສັດມະຫາຊົນ)",4,"FILE_PATH=https://minio.prior-dev.app/rcms/public/capital-request-form-template/request-form-public-company.docx",0],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","ORD_PART","Registered Capital Contribution Notification Application (Partnership)","ຄຳຮ້ອງແຈ້ງປະກອບທຶນຈົດທະບຽນ (ວິສາຫະກິດຮຸ້ນສ່ວນ)",5,"FILE_PATH=https://minio.prior-dev.app/rcms/public/capital-request-form-template/request-form-partnership.docx",0],
    ["CAPITAL_REQUEST_FORM_TEMPLATE","LIM_PART","Registered Capital Contribution Notification Application (Partnership)","ຄຳຮ້ອງແຈ້ງປະກອບທຶນຈົດທະບຽນ (ວິສາຫະກິດຮຸ້ນສ່ວນ)",6,"FILE_PATH=https://minio.prior-dev.app/rcms/public/capital-request-form-template/request-form-partnership.docx",0],
    ["CAPITAL_STATUS","DRAFT","Draft","ຮ່າງ",0,"",0],
    ["CAPITAL_STATUS","PENDING","Pending","ລໍກວດສອບ",1,"",0],
    ["CAPITAL_STATUS","APPROVED","Approved","ອະນຸມັດແລ້ວ",2,"",0],
    ["CAPITAL_STATUS","REJECTED","Rejected","ຖືກປະຕິເສດ",3,"",0],
    ["CAPITAL_STATUS","COMPLETED","Complete","ສຳເລັດ",4,"",0],
    ["CAPITAL_STATUS","RETURNED","Returned","ສົ່ງກັບ",5,"",0],
    ["CAPITAL_STATUS","APPRAISAL_PENDING","Pending Appraisal","ລໍການປະເມີນ",6,"",0],
    ["CAPITAL_STATUS","REJECT_PENDING","Awaiting reject decision","",7,"",0],
    ["CAPITAL_TYPE","CASH","Cash","ເງິນສົດ",1,"PENDING_APPROVE",0],
    ["CAPITAL_TYPE","ASSET","Asset","ຊັບສິນ",2,"PENDING_APPRAISER",0],
    ["CAPITAL_TYPE","LABOUR","Labour","ແຮງງານ",3,"PENDING_APPROVE",0],
    ["CAPITAL_VEHICLE_DOCUMENT","VEHICLE_REGISTRATION","Vehicle Registration Certificate","ສຳເນົາ ໃບທະບຽນຍານພາຫະນະ",1,"MANDATORY",0],
    ["CAPITAL_VEHICLE_DOCUMENT","ASSET_PHOTO","Asset photos","ຮູບຖ່າຍຊັບສິນ",2,"",1],
    ["CAPITAL_VEHICLE_DOCUMENT","OWNERSHIP_TRANSFER","Ownership Transfer Document from the Department of Transport","ໃບໂອນມອບກຳມະສິດ ຈາກກົມຂົນສົ່ງ",2,"MANDATORY",0],
    ["CAPITAL_VEHICLE_DOCUMENT","VALUATION_REPORT","Valuation Report","ໃບປະເມີນລາຄາ",3,"",0],
    ["CAPITAL_VEHICLE_DOCUMENT","ENCUMBRANCE_FREE_CERTIFICATE","Certificate of No Encumbrance","ໃບຢັ້ງຢືນປອດພັນທະ",4,"",0],
    ["CAPITAL_VEHICLE_DOCUMENT","OTHER","Other","ອື່ນໆ",5,"",0],
    ["DOCUMENT_TYPE","OWNER_ID","Owner's ID card or passport","ບັດປະຈຳຕົວ ຫຼື ໜັງສືຜ່ານແດນ ເຈົ້າຂອງວິສາຫະກິດ",2,"",0],
    ["DOCUMENT_TYPE","PARTNERSHIP_AGREEMENT","Partnership agreement","ສັນຍາຫຸ້ນສ່ວນ",3,"",0],
    ["DOCUMENT_TYPE","PARTNER_ID","Partners' ID cards or passports","ບັດປະຈຳຕົວ ຫຼື ໜັງສືຜ່ານແດນຂອງຜູ້ເປັນຫຸ້ນສ່ວນ",4,"",0],
    ["DOCUMENT_TYPE","COMPANY_REGULATION","Articles of association","ກົດລະບຽບບໍລິສັດ",5,"",0],
    ["DOCUMENT_TYPE","SHAREHOLDER_LIST","Shareholder register","ບັນຊີລາຍຊື່ຜູ້ຖືຮຸ້ນ",6,"",0],
    ["DOCUMENT_TYPE","POWER_OF_ATTORNEY","Letter of authorization","ໜັງສືມອບສິດ",7,"",0],
    ["DOCUMENT_TYPE","ESTABLISHMENT_AGREEMENT","Establishment decision","ຂໍ້ຕົກລົງສ້າງຕັ້ງວິສາຫະກິດ",8,"",0],
    ["DOCUMENT_TYPE","REPRESENTATIVE_APPOINTMENT","Appointment letter of the representative","ໜັງສືແຕ່ງຕັ້ງຜູ້ຕາງໜ້າ",9,"",0],
    ["DOCUMENT_TYPE","JOINT_VENTURE_CONTRACT","Joint venture agreement","ສັນຍາຮ່ວມທຶນ",10,"",0],
    ["DOCUMENT_TYPE","COOPERATIVE_REG_CERT","Cooperative registration certificate","ໃບທະບຽນສະຫະກອນ",11,"",0],
    ["DOCUMENT_TYPE","COOPERATIVE_REGULATION","Cooperative charter","ກົດລະບຽບສະຫະກອນ",12,"",0],
    ["DOCUMENT_TYPE","MEMBER_LIST","Member list","ບັນຊີລາຍຊື່ສະມາຊິກ",13,"",0],
    ["DOCUMENT_TYPE","ENTERPRISE_REG_CERT","Enterprise registration certificate","ໃບຢັ້ງຢືນການຈົດທະບຽນວິສາຫະກິດ",14,"",0],
    ["DOCUMENT_TYPE","SHARE_CERTIFICATE","Copy of Share Certificate","ສຳເນົາ ໃບຮຸ້ນ",15,"",0],
    ["ENTERPRISE_TYPE","IND_ENT","Individual enterprise","",1,"",0],
    ["ENTERPRISE_TYPE","LIM_COMP","Limited company","",2,"",0],
    ["ENTERPRISE_TYPE","SLIM_COMP","Single-member limited company","",3,"",0],
    ["ENTERPRISE_TYPE","PUB_COMP","Public company","",4,"",0],
    ["ENTERPRISE_TYPE","ORD_PART","Ordinary partnership","",5,"",0],
    ["ENTERPRISE_TYPE","LIM_PART","Limited partnership","",6,"",0],
    ["FORM","REGISTRATION","User registration","",1,"",0],
    ["INVOICE_ITEM_TYPE","PENALTY_OVERDUE_TIER1","Late capital contribution penalty, first period","ຄ່າປັບລະດັບ 1",1,"",0],
    ["INVOICE_ITEM_TYPE","PENALTY_OVERDUE_TIER2","Late capital contribution penalty, second period","ຄ່າປັບລະດັບ 2",2,"",0],
    ["INVOICE_STATUS","PENDING","Awaiting payment","ລໍຊຳລະ",1,"",0],
    ["INVOICE_STATUS","PAID","Confirmed","ຊຳລະແລ້ວ",2,"",0],
    ["INVOICE_STATUS","WAIVE","Waived","ຍົກເວັ້ນ",3,"",0],
    ["INVOICE_TYPE","REGISTRATION","Registration fee","ຄ່າທຳນຽມຈົດທະບຽນ",1,"",0],
    ["INVOICE_TYPE","PENALTY_OVERDUE","Late capital contribution penalty","ຄ່າປັບຊຳລະຊັກຊ້າ",2,"",0],
    ["PAID_STATUS","PENDING","Pending","ລໍຊຳລະ",1,"",0],
    ["PAID_STATUS","PARTIAL","Partly paid","ຊຳລະບາງສ່ວນ",2,"",0],
    ["PAID_STATUS","COMPLETED","Fully paid","ຄົບຖ້ວນ",3,"",0],
    ["PAID_STATUS","OVERDUE","Overdue","ເກີນກຳນົດ",4,"",0],
    ["PAID_STATUS","INCREASE_PENDING","Increase pending","ລໍເພີ່ມທຶນ",5,"",0],
    ["PAYMENT_TYPE","ONETIME","Full payment","",1,"",0],
    ["PAYMENT_TYPE","INSTALLMENT","Installment","",2,"",0],
    ["PENALTY_OVERDUE","PENALTY_OVERDUE_TIER1","Overdue penalty, 1st instalment","",1,"500000",0],
    ["PENALTY_OVERDUE","PENALTY_OVERDUE_TIER2","Overdue penalty, 2nd instalment","",2,"1000000",0],
    ["SKILL_TYPE","TECHNICAL_EXPERTISE","Technical expertise","",1,"",0],
    ["SKILL_TYPE","MANAGEMENT","Management","",2,"",0],
    ["SKILL_TYPE","PROFESSIONAL_SERVICE","Professional services","",3,"",0],
    ["SKILL_TYPE","SKILLED_LABOUR","Skilled labour","",4,"",0],
    ["VALUATION_FIRM","LAO_VALUATION","Lao Valuation Co., Ltd.","",1,"",0],
    ["VALUATION_FIRM","MEKONG_APPRAISAL","Mekong Appraisal","",2,"",0]
  ],
  types: [["IND_ENT",1,"REGISTRATION"],["LIM_COMP",1,"REGISTRATION"],["SLIM_COMP",1,"REGISTRATION"],["PUB_COMP",1,"REGISTRATION"],["ORD_PART",1,"REGISTRATION"],["LIM_PART",1,"REGISTRATION"]],   // enterprise_type rows: [code, isActive, formCode]; names come from the ENTERPRISE_TYPE parameter group
  docs: [["IND_ENT","NEW","OWNER_ID",1],["IND_ENT","NEW","ENTERPRISE_REG_CERT",1]],   // document requirements: [enterpriseType, applicationType, documentType, mandatory]
  // 15/12 DEC-375: [date, time, traceId, endpoint, destination, type, activity, status, duration] newest first. type 'int' = our own services, 'ext' = other systems (DEC-147);
  // status 'ok' / 'fail'. One request can log an internal and an external row with the same trace ID. Mockup log days end 18/11/2026 (same as the dashboard log card).
  api: [
    ["2026-11-18","16:49:04","BESSYD3JMB3TA5NRPB2M6NUNOU","/api/v2/ext/open-service/api/v1/qrcode/generate","APB Payment Gateway","ext","Generate payment QR","ok","0.1s"],
    ["2026-11-18","16:49:04","BESSYD3JMB3TA5NRPB2M6NUNOU","/api/v1/apb/qrcode/generate","RCMS Core Service","int","Generate payment QR","ok","0.1s"],
    ["2026-11-18","15:20:37","KQ7RT2WX9MDF4HZ6PLB3NCVA8E","/api/v2/ext/open-service/api/v1/payment/inquiry","APB Payment Gateway","ext","Check payment status","ok","0.3s"],
    ["2026-11-18","15:20:36","KQ7RT2WX9MDF4HZ6PLB3NCVA8E","/api/v1/apb/payment/inquiry","RCMS Core Service","int","Check payment status","ok","0.4s"],
    ["2026-11-18","11:02:15","T4HN8VZ2QK6MXR3BJW9DLF5CPY","/api/ebrs/enterprise/{tin}","eBRS","ext","Get enterprise data","fail","30.0s"],
    ["2026-11-18","11:02:15","T4HN8VZ2QK6MXR3BJW9DLF5CPY","/api/v1/enterprise/sync","RCMS Core Service","int","Sync enterprise data","fail","30.1s"],
    ["2026-11-18","09:41:30","R2MW6KJ9TB4QXN7HCZ3VPD8LFA","/api/gateway/ums/users/me","UMS","int","Get user profile","ok","0.2s"],
    ["2026-11-18","09:15:04","F8PZ3LQ6WN2KDM9XRB7TCJ4HVE","/api/gateway/ums/auth/login","UMS","int","Sign in","ok","0.4s"],
    ["2026-11-17","22:05:40","W5CJ9HD2PX7MKQ4TRN8BZL3FVA","/api/ebrs/reference-data","eBRS","ext","Sync reference data","fail","2.2s"],
    ["2026-11-17","14:12:18","N3XB7QF5KZ9DPW2LMH6CRT4JVE","/api/minio/upload","MinIO","int","Upload document","ok","0.3s"],
    ["2026-11-17","10:30:47","H9DM4ZR7XB2QNK6PWC3TLF8JVA","/api/taxris/tin/verify","TaxRIS","ext","Verify TIN","ok","0.8s"],
    ["2026-11-17","09:05:11","C6LT2WN8RQ4ZXJ9MBK3PDH7FVE","/api/gateway/ums/auth/login","UMS","int","Sign in","ok","0.4s"],
    ["2026-11-16","16:40:02","P7QK3XM9ZD2WRB6HNL4CTJ8FVA","/api/ebrs/enterprise/{tin}","eBRS","ext","Get enterprise data","ok","1.2s"]
  ]
};
  Object.keys(I18N.en).forEach(function (k) { D.en['rwSet.' + k] = I18N.en[k]; });
  Object.keys(I18N.lo).forEach(function (k) { D.lo['rwSet.' + k] = I18N.lo[k]; });

  var TABS = [
    ['param', 'rwSet.nav.subItems.parameters'], ['enttype', 'rwSet.nav.subItems.enterpriseTypes']
  ];
  var APPS = ['NEW', 'AMENDMENT', 'CAPITAL_INCREASE', 'DISSOLUTION'];
  var CREATOR = 'admin';   // createdBy of seeded rows and rows made in the mockup
  var NAME_MAX = 255, CODE_MAX = 50, TAGS_MAX = 255;


  /* ---------- helpers ---------- */
  function r(p, v) {   // rcms-web t(): text of the JSON path, {{x}} interpolated, HTML-escaped
    var s = t('rwSet.' + p);
    if (v) Object.keys(v).forEach(function (k) { s = s.split('{{' + k + '}}').join(String(v[k])); });
    return esc(s);
  }
  function rn(p, n, v) { v = v || {}; v.count = n; return r(p + (n === 1 ? '_one' : '_other'), v); }
  var ICO = {
    search: '<circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/>',
    lock: '<rect width="18" height="11" x="3" y="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/>',
    inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>'
  };
  function ico(n) { return '<svg class="rw-ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + ICO[n] + '</svg>'; }
  function match(q) {
    var n = String(q || '').trim().toLowerCase(), f = [].slice.call(arguments, 1);
    return !n || f.some(function (x) { return String(x == null ? '' : x).toLowerCase().indexOf(n) >= 0; });
  }
  function isSys(x) { return x.createdBy === 'SYSTEM'; }
  function ensure() { if (!S.rwset) S.rwset = rwInit(); return S.rwset; }
  function pill(tone, label) { return '<span class="pill p-' + tone + '">' + label + '</span>'; }
  function btn(label, act, o) {   // antd-like Button: o = {pri, sm, dng, dis, attrs}
    o = o || {};
    return '<button type="button" class="rw-btn' + (o.pri ? ' pri' : '') + (o.sm ? ' sm' : '') + (o.dng ? ' dng' : '') + '"' + (act ? ' data-rwa="' + act + '"' : '') + (o.dis ? ' disabled' : '') + (o.attrs ? ' ' + o.attrs : '') + '>' + label + '</button>';
  }
  function link(label, act, attrs, dng) { return '<button type="button" class="rw-link' + (dng ? ' dng' : '') + '" data-rwa="' + act + '" ' + (attrs || '') + '>' + label + '</button>'; }
  function seg(opts, val, act, attrs, dis) {   // antd Segmented size small; opts [[value, label]]
    return '<span class="rw-seg">' + opts.map(function (o) {
      return '<button type="button" class="' + (o[0] === val ? 'on' : '') + '" data-rwa="' + act + '" data-v="' + esc(o[0]) + '" ' + (attrs || '') + (dis ? ' disabled' : '') + '>' + o[1] + '</button>';
    }).join('') + '</span>';
  }
  function searchIn(name, val, ph) {   // antd Input allowClear + search prefix, live
    return '<label class="rw-in">' + ico('search') + '<input id="rwi-' + name + '" data-rwin="' + name + '" value="' + esc(val) + '" placeholder="' + ph + '" aria-label="' + ph + '" autocomplete="off">' +
      (val ? '<button type="button" class="rw-clr" data-rwa="clr" data-n="' + name + '" aria-label="clear">' + ico('x') + '</button>' : '') + '</label>';
  }
  function cardHead(title, cnt, acts, tools, push) {   // DataTable card header: title, count pill, actions, toolbar row
    return '<div class="h rw-h' + (acts || tools ? ' pad' : '') + '"><h3>' + title + '</h3>' +
      (cnt != null ? '<span class="cnt' + (push ? ' push' : '') + '">' + cnt + '</span>' : '') +
      (acts ? '<div class="rw-acts">' + acts + '</div>' : '') + (tools ? '<div class="rw-tools">' + tools + '</div>' : '') + '</div>';
  }
  function emptyBox(title, hint, spare) { return '<div class="empty rw-empty' + (spare ? ' spare' : '') + '"><b>' + title + '</b>' + (hint || '') + '</div>'; }

  /* ---------- seed (in-memory) ---------- */
  function rwInit() {
    var R = { seq: 100 };
    // DB rows carry no created_by, so every seeded group / item is treated as created by CREATOR (editable, special purpose included)
    var groups = DATA.groups.map(function (x, i) { return { groupId: 'g' + (i + 1), groupCode: x[0], nameEn: x[1], nameLo: x[2], createdBy: CREATOR }; });
    var gid = {}; groups.forEach(function (g) { gid[g.groupCode] = g.groupId; });
    var items = DATA.items.map(function (x, i) {
      return { paramId: 'p' + (i + 1), groupId: gid[x[0]], paramCode: x[1], nameEn: x[2], nameLo: x[3], sortOrder: x[4], specialPurpose: x[5], discontinued: !!x[6], createdBy: CREATOR };
    });
    R.groups = groups; R.items = items;
    R.p = { group: null, gq: '', q: '', status: 'all' };
    var et = items.filter(function (i) { return i.groupId === gid.ENTERPRISE_TYPE; });
    R.types = DATA.types.map(function (x) {
      var n = et.filter(function (i) { return i.paramCode === x[0]; })[0];
      return { code: x[0], nameLo: n ? n.nameLo : '', nameEn: n ? n.nameEn : x[0], sortOrder: n ? n.sortOrder : 99, isActive: !!x[1], setUp: true, formCode: x[2] };
    });
    et.forEach(function (n) {   // enterprise types with no enterprise_type row yet: listed as "Not set up"
      if (!R.types.some(function (x) { return x.code === n.paramCode; })) R.types.push({ code: n.paramCode, nameLo: n.nameLo, nameEn: n.nameEn, sortOrder: n.sortOrder, isActive: false, setUp: false, formCode: '' });
    });
    R.docs = DATA.docs.map(function (x, i) { return { reqId: 'r' + (i + 1), type: x[0], app: x[1], doc: x[2], mandatory: !!x[3] }; });
    R.et = { sel: null, app: 'NEW' };
    R.subFee = 0;   // DEC-253: capital payment submission fee (LAK), MOIC charges nothing now; no admin UI since DEC-303, read by shared/declare-form.js
    return R;
  }
  function gById(id) { return ensure().groups.filter(function (g) { return g.groupId === id; })[0]; }
  function gByCode(c) { return ensure().groups.filter(function (g) { return g.groupCode === c; })[0]; }
  function itemsOf(g) { return ensure().items.filter(function (i) { return i.groupId === g.groupId; }).sort(function (a, b) { return a.sortOrder - b.sortOrder; }); }
  function inUse(g) { return itemsOf(g).filter(function (i) { return !i.discontinued; }).length; }
  function pById(id) { return ensure().items.filter(function (i) { return i.paramId === id; })[0]; }
  function param(groupCode, code) { var g = gByCode(groupCode); return g ? ensure().items.filter(function (i) { return i.groupId === g.groupId && i.paramCode === code; })[0] : null; }
  function formOf(code) { return code ? param('FORM', code) : null; }
  function docParam(code) { return param('DOCUMENT_TYPE', code); }
  function tOf(code) { return ensure().types.filter(function (x) { return x.code === code; })[0]; }
  function docsOfType(code) { return ensure().docs.filter(function (d) { return d.type === code; }); }

  /* ---------- Parameters ---------- */
  function pageParam() {
    var R = ensure(), p = R.p, groups = R.groups;
    var sel = groups.filter(function (g) { return g.groupCode === p.group; })[0] || groups[0];
    if (sel) p.group = sel.groupCode;
    var shown = groups.filter(function (g) { return match(p.gq, g.groupCode, g.nameEn, g.nameLo); });
    var rows = shown.map(function (g) {
      var on = sel && g.groupCode === sel.groupCode;
      return '<button type="button" class="rw-grow' + (on ? ' on' : '') + '" data-rwa="gsel" data-c="' + esc(g.groupCode) + '"' + (on ? ' aria-current="true"' : '') + '>' +
        '<span class="gt"><b>' + esc(g.nameEn) + '</b><span class="num">' + esc(g.groupCode) + '</span></span>' +
        (isSys(g) ? '<span class="lk" title="' + r('masterData.params.groups.systemGroup') + '">' + ico('lock') + '</span>' : '') +
        '<span class="gc num">' + inUse(g) + '</span></button>';
    }).join('');
    var left = '<section class="card rw-gcard"><div class="h rw-h"><h3>' + r('masterData.params.groups.title') + '</h3><span class="cnt">' + groups.length + '</span></div>' +
      '<div class="rw-gs">' + searchIn('p.gq', p.gq, r('masterData.params.groups.search')) + '</div>' +
      '<div class="rw-glist">' + (shown.length ? rows : '<div class="rw-gempty"><b>' + r('masterData.params.groups.noMatch') + '</b></div>') + '</div>' +
      '<div class="rw-gf">' + btn(r('masterData.params.groups.newGroup'), 'gnew', { sm: 1 }) + '</div></section>';
    var right;
    if (!sel) right = '<div class="card rw-nogrp"><b>' + r('masterData.params.groups.noGroups') + '</b></div>';
    else right = paramPanel(sel);
    return '<div class="rw-pm">' + left + right + '</div>';
  }
  function paramPanel(g) {
    var p = ensure().p, all = itemsOf(g);
    var rows = all.filter(function (i) { return match(p.q, i.paramCode, i.nameEn, i.nameLo) && (p.status === 'all' || i.discontinued === (p.status === 'discontinued')); });
    var sys = isSys(g);
    var meta = '<div class="rw-meta"><span class="rw-s12">' + esc(g.nameLo) + '</span><span class="rw-cp num">' + esc(g.groupCode) + '</span>' +
      (sys ? '<span class="rw-cp idle">' + ico('lock') + r('masterData.params.head.system') + '</span>' : '<span class="rw-cp soft">' + r('masterData.params.head.createdBy', { name: g.createdBy }) + '</span>') +
      '<span class="rw-mut">' + rn('masterData.params.head.itemCount', inUse(g)) + '</span></div>' +
      (sys ? '<div class="rw-note"><b>' + r('masterData.params.head.systemNoteTitle') + '</b> ' + r('masterData.params.head.systemNoteBody') + '</div>' : '');
    var filt = '<div class="rw-filt"><div class="rw-fs">' + searchIn('p.q', p.q, r('masterData.params.filters.search')) + '</div>' +
      seg([['all', r('masterData.params.status.all')], ['inUse', r('masterData.params.status.inUse')], ['discontinued', r('masterData.params.status.discontinued')]], p.status, 'pstat') + '</div>';
    var acts = btn(r('masterData.params.head.editGroup'), 'gedit', { sm: 1 }) + btn(r('masterData.params.head.addItem'), 'iadd', { sm: 1, pri: 1 });
    var pg = paginate('rwpItems', rows, JSON.stringify([g.groupId, p.q, p.status]), 10);
    var heads = [['masterData.params.columns.order'], ['masterData.params.columns.code'], ['masterData.params.columns.nameLo'], ['masterData.params.columns.nameEn'], ['masterData.params.columns.specialPurpose'],
      ['masterData.params.columns.status'], ['masterData.params.columns.createdBy'], ['masterData.params.columns.actions', 1]];
    var thead = '<tr>' + heads.map(function (h, i) { return '<th' + (h[1] ? ' class="r"' : '') + (i === 0 ? ' style="padding-left:18px"' : i === heads.length - 1 ? ' style="padding-right:18px"' : '') + '>' + r(h[0]) + '</th>'; }).join('') + '</tr>';
    var dash = '<span class="rw-mut">—</span>';
    var body;
    if (!all.length) body = emptyBox(r('masterData.params.empty.noItems'), '', 1) + '<div class="rw-emptyact">' + btn(r('masterData.params.head.addItem'), 'iadd', { sm: 1 }) + '</div>';
    else if (!rows.length) body = emptyBox(r('common.noMatch'), r('common.noMatchS'));
    else body = '<table class="tight rw-ptab"><thead>' + thead + '</thead><tbody>' + pg.items.map(function (i) {
      return '<tr><td class="num" style="padding-left:18px">' + i.sortOrder + '</td><td class="num rw-code">' + esc(i.paramCode) + '</td>' +
        '<td>' + (i.nameLo.trim() ? esc(i.nameLo) : dash) + '</td><td class="rw-nen">' + esc(i.nameEn) + '</td>' +
        '<td class="rw-spc">' + (i.specialPurpose ? '<span class="num rw-s12">' + esc(i.specialPurpose) + '</span>' : dash) + '</td>' +
        '<td>' + (i.discontinued ? pill('idle', r('masterData.params.status.discontinued')) : pill('ok', r('masterData.params.status.inUse'))) + '</td>' +
        '<td>' + (isSys(i) ? '<span class="rw-by">' + ico('lock') + '<span class="rw-mut">' + r('masterData.params.head.system') + '</span></span>' : '<span class="num rw-s12">' + esc(i.createdBy) + '</span>') + '</td>' +
        '<td class="r" style="padding-right:18px">' + (i.discontinued ? link(r('masterData.params.actions.restore'), 'irest', 'data-id="' + i.paramId + '"') : link(r('common.edit'), 'iedit', 'data-id="' + i.paramId + '"')) + '</td></tr>';
    }).join('') + '</tbody></table>' + pg.bar;
    return '<section class="card rw-itemcard">' + cardHead(esc(g.nameEn), all.length ? (rows.length !== all.length ? rows.length + ' / ' + all.length : all.length) : null, acts, meta + filt, false) +
      '<div class="c" style="padding:0">' + body + '</div></section>';
  }

  /* ---------- Enterprise Types ---------- */
  function etStatus(x) { return !x.setUp ? ['warn', 'masterData.enterpriseTypes.status.notSetUp'] : x.isActive ? ['ok', 'masterData.enterpriseTypes.status.active'] : ['idle', 'masterData.enterpriseTypes.status.inactive']; }
  function pageEt() {
    var R = ensure(), E = R.et, types = R.types.slice().sort(function (a, b) { return a.sortOrder - b.sortOrder; });
    var sel = types.filter(function (x) { return x.code === E.sel; })[0] || types[0];
    if (!sel) return '<div class="rw-etempty"><div class="empty rw-empty"><b>' + r('masterData.enterpriseTypes.empty') + '</b></div></div>';
    E.sel = sel.code;
    var rows = types.map(function (x) {
      var st = etStatus(x), f = x.formCode;
      return '<tr class="rw-clk' + (x.code === sel.code ? ' on' : '') + '" tabindex="0" data-rwa="etsel" data-c="' + esc(x.code) + '"' + (x.code === sel.code ? ' aria-current="true"' : '') + '>' +
        '<td><div class="rw-two"><span class="rw-s125">' + esc(x.nameEn) + '</span><span class="num rw-cap">' + esc(x.code) + '</span></div></td>' +
        '<td>' + (f ? '<span class="num rw-s12">' + esc(f) + '</span>' : '<span class="rw-s12 rw-mut">' + r('masterData.enterpriseTypes.list.noForm') + '</span>') + '</td>' +
        '<td class="r num rw-s12">' + docsOfType(x.code).length + '</td><td>' + pill(st[0], r(st[1])) + '</td></tr>';
    }).join('');
    var list = '<section class="card rw-etlist"><div class="h rw-h"><h3>' + r('masterData.enterpriseTypes.list.title') + '</h3><span class="cnt push">' + types.length + '</span></div>' +
      '<table class="rw-ettab"><thead><tr><th style="padding-left:18px">' + r('masterData.enterpriseTypes.columns.type') + '</th><th style="width:130px">' + r('masterData.enterpriseTypes.columns.form') +
      '</th><th class="r" style="width:56px">' + r('masterData.enterpriseTypes.columns.docs') + '</th><th style="width:110px;padding-right:18px">' + r('masterData.enterpriseTypes.columns.status') + '</th></tr></thead><tbody>' + rows + '</tbody></table></section>';
    return '<div class="rw-et">' + list + etPanel(sel) + '</div>';
  }
  function etPanel(x) {
    var E = ensure().et, st = etStatus(x), f = formOf(x.formCode);
    var head = '<div class="rw-ethead"><div class="rw-ett"><h3>' + esc(x.nameEn) + '</h3>' + (x.nameLo ? '<span class="rw-s12 rw-ink2">' + esc(x.nameLo) + '</span>' : '') + '</div>' + btn(r('common.edit'), 'etedit', { sm: 1 }) + '</div>' +
      '<div class="rw-meta" style="margin-top:8px"><span class="rw-cp num">' + esc(x.code) + '</span>' + pill(st[0], r(st[1])) + '</div>' +
      '<div class="rw-s125 rw-ink2" style="margin-top:12px">' + (x.formCode ? r('masterData.enterpriseTypes.head.formSummary', { code: x.formCode, name: f ? f.nameEn : '' }) : r('masterData.enterpriseTypes.head.noForm')) + '</div>' +
      (x.setUp && !x.isActive ? '<div class="rw-s12 rw-mut" style="margin-top:12px">' + r('masterData.enterpriseTypes.head.inactiveNote') + '</div>' : '') +
      (!x.setUp ? '<div class="rw-alert" style="margin-top:12px">' + ico('info') + '<span class="am">' + r('masterData.enterpriseTypes.head.notSetUpAlert') + '</span>' + btn(r('masterData.enterpriseTypes.head.setUp'), 'etedit', { sm: 1 }) + '</div>' : '');
    var app = APPS.indexOf(E.app) >= 0 ? E.app : APPS[0];
    var tabs = '<div class="rw-tabs" role="tablist">' + APPS.map(function (a) {
      var n = docsOfType(x.code).filter(function (d) { return d.app === a; }).length;
      return '<button type="button" class="rw-tab' + (a === app ? ' on' : '') + '" role="tab" data-rwa="etab" data-v="' + a + '">' + r('masterData.enterpriseTypes.tabs.' + a) + ' <span class="num rw-cap">' + n + '</span></button>';
    }).join('') + '</div>';
    var docs = docsOfType(x.code).filter(function (d) { return d.app === app; });
    var appLbl = r('masterData.enterpriseTypes.tabs.' + app);
    var addBtn = btn(r('masterData.enterpriseTypes.documents.add'), 'etadd', { sm: 1, pri: 1, dis: !x.setUp });
    var table;
    if (!docs.length) table = '<div class="rw-detable"><div class="rw-demp"><b>' + r('masterData.enterpriseTypes.documents.emptyTab', { application: appLbl }) + '</b>' + btn(r('masterData.enterpriseTypes.documents.add'), 'etadd', { sm: 1, dis: !x.setUp }) + '</div></div>';
    else table = '<table class="rw-detable"><thead><tr><th>' + r('masterData.enterpriseTypes.columns.document') + '</th><th>' + r('masterData.enterpriseTypes.columns.requirement') + '</th><th class="r">' + r('masterData.enterpriseTypes.columns.actions') + '</th></tr></thead><tbody>' +
      docs.map(function (d) {
        var dp = docParam(d.doc), nm = dp ? dp.nameEn : d.doc;
        return '<tr><td><div class="rw-two"><span class="rw-s125 rw-ink">' + esc(nm) + (dp && dp.discontinued ? ' ' + pill('idle', r('masterData.enterpriseTypes.documents.discontinued')) : '') + '</span><span class="num rw-cap">' + esc(d.doc) + '</span></div></td>' +
          '<td>' + seg([['mandatory', r('masterData.enterpriseTypes.documents.mandatory')], ['optional', r('masterData.enterpriseTypes.documents.optional')]], d.mandatory ? 'mandatory' : 'optional', 'reqset', 'data-id="' + d.reqId + '"') + '</td>' +
          '<td class="r">' + link(r('masterData.enterpriseTypes.documents.remove'), 'rmdoc', 'data-id="' + d.reqId + '" aria-label="' + r('masterData.enterpriseTypes.documents.removeFor', { name: nm }) + '"', 1) + '</td></tr>';
      }).join('') + '</tbody></table>';
    return '<section class="card rw-etpanel">' + head + '<hr class="rw-hr">' + tabs + '<div class="rw-addrow">' + addBtn + '</div>' + table + '</section>';
  }

  /* ---------- API Log ---------- */
  /* 15/12 DEC-375: layout of the real API Log page. Filter card: Search (endpoint or trace ID), Type, Status, Start date, End date (labels above, dd/mm/yyyy,
     calendar icon, x clears the field to empty), then Search + Clear at the right. Nothing filters until Search (or Enter in Search); Clear resets.
     Dates default to today .. today, both required, range up to 31 days (DEC-374 rule of the external log API); errors show under their own field.
     Table card "API Log": Time (date + time) | Trace ID | Endpoint | Destination | Type | Activity | Status | Duration. State: S.rwApi (draft) / S.rwApi.app (searched). */
  Object.assign(D.en, { alSearch: 'Search', alSearchPh: 'Endpoint or trace ID', alType: 'Type', alAllTypes: 'All types', alStatus: 'Status', alAllSt: 'All statuses',
    alFrom: 'Start date', alTo: 'End date', alDatePh: 'dd/mm/yyyy', alBtnSearch: 'Search', alBtnClear: 'Clear', alTrace: 'Trace ID', alEndpoint: 'Endpoint', alFailed: 'Failed',
    alErrFrom: 'Select a start date', alErrTo: 'Select an end date', alErrOrder: 'The end date must be on or after the start date', alErrRange: 'Select a range of up to 31 days', alClrDate: 'Clear date', alEmpty: 'No API calls match the filter' });
  Object.assign(D.lo, { alSearch: 'ຄົ້ນຫາ', alSearchPh: 'Endpoint ຫຼື trace ID', alType: 'ປະເພດ', alAllTypes: 'ທຸກປະເພດ', alStatus: 'ສະຖານະ', alAllSt: 'ທຸກສະຖານະ',
    alFrom: 'ວັນທີເລີ່ມ', alTo: 'ວັນທີສິ້ນສຸດ', alDatePh: 'dd/mm/yyyy', alBtnSearch: 'ຄົ້ນຫາ', alBtnClear: 'ລ້າງ', alTrace: 'Trace ID', alEndpoint: 'Endpoint', alFailed: 'ບໍ່ສຳເລັດ',
    alErrFrom: 'ເລືອກວັນທີເລີ່ມ', alErrTo: 'ເລືອກວັນທີສິ້ນສຸດ', alErrOrder: 'ວັນທີສິ້ນສຸດຕ້ອງບໍ່ກ່ອນວັນທີເລີ່ມ', alErrRange: 'ເລືອກຊ່ວງບໍ່ເກີນ 31 ມື້', alClrDate: 'ລ້າງວັນທີ', alEmpty: 'ບໍ່ມີລາຍການທີ່ກົງກັບຕົວກອງ' });
  ICO.calendar = '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>';
  ICO.brush = '<path d="m16 22-1-4"/><path d="M19 13.99a1 1 0 0 0 1-1V12a2 2 0 0 0-2-2h-3a1 1 0 0 1-1-1V4a2 2 0 0 0-4 0v5a1 1 0 0 1-1 1H6a2 2 0 0 0-2 2v.99a1 1 0 0 0 1 1"/><path d="M5 14h14l1.973 6.767A1 1 0 0 1 20 22H4a1 1 0 0 1-.973-1.233z"/><path d="m8 22 1-4"/>';
  var AL_TODAY = '2026-11-18', AL_MAX = 31;   // mockup "today" of the logs; the real page uses the current date
  function alAdd(iso, n) { var d = new Date(iso + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function alDays(a, b) { return Math.round((new Date(b + 'T00:00:00Z') - new Date(a + 'T00:00:00Z')) / 864e5) + 1; }
  function alDmy(iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; }
  function alDef() { return { q: '', type: 'all', st: 'all', f: AL_TODAY, t: AL_TODAY }; }
  function alState() {
    if (!S.rwApi) { S.rwApi = alDef(); S.rwApi.err = null; S.rwApi.app = alDef(); }
    return S.rwApi;
  }
  function alErr(f, to) {
    if (!f || !to) return { f: f ? '' : 'alErrFrom', t: to ? '' : 'alErrTo' };
    if (to < f) return { t: 'alErrOrder' };
    if (alDays(f, to) > AL_MAX) return { t: 'alErrRange' };
    return null;
  }
  function alRows() {
    var a = alState().app, q = a.q.trim().toLowerCase();
    return DATA.api.filter(function (l) {
      return (!q || l[3].toLowerCase().indexOf(q) >= 0 || l[2].toLowerCase().indexOf(q) >= 0) && (a.type === 'all' || l[5] === a.type) &&
        (a.st === 'all' || l[7] === a.st) && (!a.f || l[0] >= a.f) && (!a.t || l[0] <= a.t);
    });
  }
  function alField(label, ctrl, err) {
    return '<div class="rw-afi"><div class="rw-alb">' + label + '</div>' + ctrl + (err ? '<div class="rw-aer" role="alert">' + t(err) + '</div>' : '') + '</div>';
  }
  function alDate(key, val, min, max, err) {
    return alField(t(key === 'f' ? 'alFrom' : 'alTo'), '<label class="rw-in rw-adate' + (err ? ' err' : '') + '">' +
      '<input readonly data-alopen="' + key + '" value="' + alDmy(val) + '" placeholder="' + t('alDatePh') + '" aria-label="' + t(key === 'f' ? 'alFrom' : 'alTo') + '">' +
      '<input type="date" class="rw-anat" tabindex="-1" aria-hidden="true" data-ald="' + key + '" value="' + val + '"' + (min ? ' min="' + min + '"' : '') + ' max="' + max + '">' +
      (val ? '<button type="button" class="rw-clr" data-alclr="' + key + '" aria-label="' + t('alClrDate') + '">' + ico('x') + '</button>' : '') + ico('calendar') + '</label>', err);
  }
  function pageApi() {
    var a = alState(), e = a.err || {};
    var fMin = a.t ? alAdd(a.t, -(AL_MAX - 1)) : '', fMax = a.t || AL_TODAY, tMin = a.f || '', tMax = a.f && alAdd(a.f, AL_MAX - 1) < AL_TODAY ? alAdd(a.f, AL_MAX - 1) : AL_TODAY;
    var opt = function (v, l, cur) { return '<option value="' + v + '"' + (v === cur ? ' selected' : '') + '>' + l + '</option>'; };
    var filt = '<section class="card rw-aflt"><div class="rw-agrid">' +
      alField(t('alSearch'), '<label class="rw-in"><input id="rwAlq" data-alq="1" value="' + esc(a.q) + '" placeholder="' + t('alSearchPh') + '" autocomplete="off"></label>') +
      alField(t('alType'), '<span class="rw-sel"><select data-alsel="type">' + opt('all', t('alAllTypes'), a.type) + opt('int', r('settings.api.internal'), a.type) + opt('ext', r('settings.api.external'), a.type) + '</select></span>') +
      alField(t('alStatus'), '<span class="rw-sel"><select data-alsel="st">' + opt('all', t('alAllSt'), a.st) + opt('ok', r('common.success'), a.st) + opt('fail', t('alFailed'), a.st) + '</select></span>') +
      alDate('f', a.f, fMin, fMax, e.f) + alDate('t', a.t, tMin, tMax, e.t) +
      '</div><div class="rw-abtns">' + btn(ico('search') + t('alBtnSearch'), '', { pri: 1, attrs: 'data-algo="1"' }) + btn(ico('brush') + t('alBtnClear'), '', { attrs: 'data-alclear="1"' }) + '</div></section>';
    var rows = alRows(), pg = paginate('rwApi', rows, JSON.stringify(a.app), 10);   // a new search goes back to page 1
    var heads = [[r('common.table.time')], [t('alTrace')], [t('alEndpoint')], [r('settings.api.destination')], [r('settings.api.type')], [r('common.table.activity')], [r('common.table.status')], [r('settings.api.duration'), 1]];
    return filt + '<section class="card">' + cardHead(r('settings.tabs.apiLog')) + '<div class="c" style="padding:12px 0 0"><table class="rw-atbl"><thead><tr>' +
      heads.map(function (h, i) { return '<th' + (h[1] ? ' class="r"' : '') + (i === 0 ? ' style="padding-left:16px"' : i === heads.length - 1 ? ' style="padding-right:16px"' : '') + '>' + h[0] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      (pg.items.length ? pg.items.map(function (l) {
        return '<tr><td style="padding-left:16px" class="num">' + alDmy(l[0]) + '<br>' + esc(l[1]) + '</td><td class="num">' + esc(l[2]) + '</td><td class="num rw-aep">' + esc(l[3]) + '</td><td>' + esc(l[4]) + '</td><td>' +
          (l[5] === 'ext' ? pill('rev', r('settings.api.external')) : pill('idle', r('settings.api.internal'))) + '</td><td>' + esc(l[6]) + '</td><td>' +
          (l[7] === 'ok' ? pill('ok', r('common.success')) : pill('bad', t('alFailed'))) + '</td><td class="r num" style="padding-right:16px">' + esc(l[8]) + '</td></tr>';
      }).join('') : '<tr><td colspan="8">' + emptyBox(t('alEmpty'), '', 1) + '</td></tr>') +
      '</tbody></table>' + pg.bar + '<div class="audit" style="margin:14px 16px 16px">' + r('settings.api.note') + '</div></div></section>';
  }
  function alBind() {
    var a = alState(), each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    var go = function () {
      a.err = alErr(a.f, a.t);
      if (!a.err) a.app = { q: a.q, type: a.type, st: a.st, f: a.f, t: a.t };
      render();
    };
    each('[data-alq]', function (el) { el.oninput = function () { a.q = el.value; }; el.onkeydown = function (ev) { if (ev.key === 'Enter') { ev.preventDefault(); go(); } }; });
    each('[data-alsel]', function (el) { el.onchange = function () { a[el.dataset.alsel] = el.value; }; });
    each('[data-ald]', function (el) { el.onchange = function () { a[el.dataset.ald] = el.value; render(); }; });
    each('[data-alopen]', function (el) {
      el.onclick = function () { var n = el.parentNode.querySelector('[data-ald]'); try { n.showPicker(); } catch (x) { n.focus(); } };
      el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); el.onclick(); } };
    });
    each('[data-alclr]', function (el) { el.onclick = function (ev) { ev.preventDefault(); ev.stopPropagation(); a[el.dataset.alclr] = ''; render(); }; });   // x leaves the field empty
    each('[data-algo]', function (el) { el.onclick = go; });
    each('[data-alclear]', function (el) { el.onclick = function () { var d = alDef(); Object.assign(a, d); a.err = null; a.app = alDef(); render(); }; });
  }

  var PAGES = { param: pageParam, enttype: pageEt, api: pageApi };
  vSet = function () {
    ensure();
    if (S.apilog) {   // DEC-162: API Log is a top-level admin menu item; S.view = 'apilog' while the shell is built so its row highlights
      S.view = 'apilog';
      try { return shell(esc(t('rwSet.nav.subItems.apiLog')), '', '<div class="rwset rwui">' + pageApi() + '</div>'); } finally { S.view = 'set'; }
    }
    var tab = TABS.some(function (x) { return x[0] === S.setTab; }) ? S.setTab : 'param';   // a stale 'fee' / 'doctype' falls back to Parameter
    S.setTab = tab;
    var def = TABS.filter(function (x) { return x[0] === tab; })[0];
    return shell(esc(t(def[1])), '', '<div class="rwset rwui">' + PAGES[tab]() + '</div>');
  };

  /* ---------- modals ---------- */
  function fi(label, ctrl, o) {
    o = o || {};
    return '<div class="rw-fi"><div class="rw-lb' + (o.req ? ' req' : '') + '">' + label + '</div>' + ctrl + (o.err ? '<div class="rw-er">' + o.err + '</div>' : '') + (o.extra ? '<div class="rw-ex">' + o.extra + '</div>' : '') + '</div>';
  }
  function tin(field, val, o) {
    o = o || {};
    return '<span class="rw-in' + (o.err ? ' err' : '') + (o.dis ? ' dis' : '') + (o.mono ? ' mono' : '') + '"><input data-rwf="' + field + '" value="' + esc(val == null ? '' : val) + '"' + (o.max ? ' maxlength="' + o.max + '"' : '') +
      (o.dis ? ' disabled' : '') + (o.ph ? ' placeholder="' + o.ph + '"' : '') + ' autocomplete="off"></span>';
  }
  function confDef(c) {
    var R = ensure(), g, i, d, ty;
    if (c.kind === 'gdel') { g = gById(c.id); return { title: r('masterData.params.groupModal.deleteTitle', { code: g.groupCode }), body: r('masterData.params.groupModal.deleteBody'), ok: r('masterData.params.groupModal.delete'), dng: 1 }; }
    if (c.kind === 'idisc') { i = pById(c.id); return { title: r('masterData.params.itemModal.discontinueTitle', { code: i.paramCode }), body: r('masterData.params.itemModal.discontinueBody'), ok: r('masterData.params.itemModal.discontinue'), dng: 1 }; }
    if (c.kind === 'irest') { i = pById(c.id); return { title: r('masterData.params.actions.restoreTitle', { code: i.paramCode }), body: r('masterData.params.actions.restoreBody'), ok: r('masterData.params.actions.restore') }; }
    if (c.kind === 'deact') { return { title: r('masterData.enterpriseTypes.modal.deactivateTitle', { code: c.id }), body: r('masterData.enterpriseTypes.modal.deactivateBody'), ok: r('masterData.enterpriseTypes.modal.deactivate'), dng: 1 }; }
    d = R.docs.filter(function (x) { return x.reqId === c.id; })[0]; ty = tOf(d.type);
    var dp = docParam(d.doc);
    return { title: r('masterData.enterpriseTypes.documents.removeTitle', { name: dp ? dp.nameEn : d.doc }), body: r('masterData.enterpriseTypes.documents.removeBody', { type: ty.nameEn, application: t('rwSet.masterData.enterpriseTypes.tabs.' + d.app) }), ok: r('masterData.enterpriseTypes.documents.remove'), dng: 1 };
  }
  function confirmModal(c) {
    var d = confDef(c);
    return '<div class="modal rwmodal rwui rwconfirm"><div class="rw-ch"><span class="rw-cic">!</span><div><div class="rw-ct">' + d.title + '</div><div class="rw-cbody">' + d.body + '</div></div></div>' +
      '<div class="rw-cf">' + btn(r('common.cancel'), 'ccx') + btn(d.ok, 'cok', { pri: !d.dng, dng: d.dng }) + '</div></div>';
  }
  function frame(title, body, foot, cls, conf) {
    return '<div class="veil" id="veil"><div class="modal rwmodal rwui' + (cls ? ' ' + cls : '') + '"><button type="button" class="rw-x" data-close aria-label="' + esc(t('close')) + '">' + ico('x') + '</button>' +
      '<div class="rw-mt">' + title + '</div>' + body + '<div class="rw-foot">' + foot + '</div></div>' + (conf ? '<div class="veil rw-cv">' + confirmModal(conf) + '</div>' : '') + '</div>';
  }
  var FOOT = function (left, ok, act, dis) { return (left || '') + '<span class="rw-fa">' + btn(r('common.cancel'), '', { attrs: 'data-close' }) + btn(ok, act, { pri: 1, dis: dis }) + '</span>'; };

  function mGroup(m) {
    var g = m.gid ? gById(m.gid) : null, v = m.v, e = m.errs || {}, edit = !!g, canDel = g && !isSys(g) && inUse(g) === 0;
    var hint = !edit ? 'codeHintNew' : isSys(g) ? 'codeHintSystem' : 'codeHintEdit';
    var body = fi(r('masterData.params.groupModal.code'), tin('groupCode', v.groupCode, { mono: 1, max: CODE_MAX, dis: edit, err: e.groupCode }), { req: 1, err: e.groupCode, extra: r('masterData.params.groupModal.' + hint) }) +
      fi(r('masterData.params.itemModal.nameLo'), tin('nameLo', v.nameLo, { ph: r('masterData.params.itemModal.nameLoPlaceholder'), err: e.nameLo }), { req: 1, err: e.nameLo }) +
      fi(r('masterData.params.itemModal.nameEn'), tin('nameEn', v.nameEn, { err: e.nameEn }), { req: 1, err: e.nameEn });
    return frame(r(edit ? 'masterData.params.groupModal.editTitle' : 'masterData.params.groupModal.newTitle'), body,
      FOOT(canDel ? link(r('masterData.params.groupModal.delete'), 'gdel', '', 1) : '', r('common.save'), 'gsave'), '', m.confirm);
  }
  function mItem(m) {
    var g = gById(m.gid), it = m.pid ? pById(m.pid) : null, v = m.v, e = m.errs || {}, edit = !!it, sys = edit && isSys(it);
    var body = fi(r('masterData.params.itemModal.group'), '<div class="rw-ro"><span class="rw-s13">' + esc(g.nameEn) + '</span><span class="num rw-cap">' + esc(g.groupCode) + '</span></div>') +
      fi(r('masterData.params.itemModal.code'), tin('paramCode', v.paramCode, { mono: 1, max: CODE_MAX, dis: edit, err: e.paramCode }), { req: 1, err: e.paramCode, extra: r(edit ? 'masterData.params.itemModal.codeHintEdit' : 'masterData.params.itemModal.codeHintNew') }) +
      fi(r('masterData.params.itemModal.nameLo'), tin('nameLo', v.nameLo, { ph: r('masterData.params.itemModal.nameLoPlaceholder'), err: e.nameLo }), { req: 1, err: e.nameLo, extra: r('masterData.params.itemModal.nameLoHint') }) +
      fi(r('masterData.params.itemModal.nameEn'), tin('nameEn', v.nameEn, { err: e.nameEn }), { req: 1, err: e.nameEn }) +
      fi(r('masterData.params.itemModal.sortOrder'), '<span class="rw-in rw-num' + (sys ? ' dis' : '') + (e.sortOrder ? ' err' : '') + '"><input type="number" min="0" step="1" data-rwf="sortOrder" value="' + esc(v.sortOrder) + '"' + (sys ? ' disabled' : '') + '></span>',
        { err: e.sortOrder, extra: sys ? r('masterData.params.itemModal.sortOrderSystem') : '' }) +
      fi(r('masterData.params.itemModal.specialPurpose'), tin('specialPurpose', v.specialPurpose, { dis: sys, err: e.specialPurpose }), { err: e.specialPurpose, extra: r(sys ? 'masterData.params.itemModal.specialPurposeSystem' : 'masterData.params.itemModal.specialPurposeHint') });   // DEC-303: optional free text (the DB column special_purpose)
    return frame(r(edit ? 'masterData.params.itemModal.editTitle' : 'masterData.params.itemModal.addTitle'), body,
      FOOT(edit && !sys ? link(r('masterData.params.itemModal.discontinue'), 'idisc', '', 1) : '', r('common.save'), 'isave'), '', m.confirm);
  }

  function mEtEdit(m) {
    var ty = tOf(m.code), v = m.v, e = m.errs || {};
    var opts = ensure().items.filter(function (i) { var g = gById(i.groupId); return g && g.groupCode === 'FORM' && !i.discontinued; }).sort(function (a, b) { return a.sortOrder - b.sortOrder; })
      .map(function (i) { return [i.paramCode, i.paramCode + ' · ' + i.nameEn]; });
    if (ty.formCode && !opts.some(function (o) { return o[0] === ty.formCode; })) { var cur = formOf(ty.formCode); opts.unshift([ty.formCode, ty.formCode + ' · ' + (cur ? cur.nameEn : '')]); }
    var sel = '<span class="rw-sel' + (e.formCode ? ' err' : '') + '"><select data-rwf="formCode"><option value=""' + (v.formCode ? '' : ' selected') + ' disabled hidden>' + r('masterData.enterpriseTypes.modal.formPlaceholder') + '</option>' +
      opts.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (v.formCode === o[0] ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></span>';
    var rad = function (val, lbl) { return '<label class="rw-rad"><input type="radio" name="rw-act" data-rwr="isActive" value="' + val + '"' + ((v.isActive ? '1' : '0') === val ? ' checked' : '') + '><i></i>' + lbl + '</label>'; };
    var body = fi(r('masterData.enterpriseTypes.modal.code'), '<span class="num rw-s13">' + esc(ty.code) + '</span>') +
      fi(r('masterData.enterpriseTypes.modal.names'), '<div class="rw-two"><span class="rw-s13">' + esc(ty.nameEn) + '</span><span class="rw-s12 rw-ink2">' + esc(ty.nameLo) + '</span></div>', { extra: r('masterData.enterpriseTypes.modal.namesHint') }) +
      fi(r('masterData.enterpriseTypes.modal.formCode'), sel, { req: 1, err: e.formCode }) +
      fi(r('masterData.enterpriseTypes.modal.status'), '<div class="rw-rads">' + rad('1', r('masterData.enterpriseTypes.status.active')) + rad('0', r('masterData.enterpriseTypes.status.inactive')) + '</div>');
    return frame(r(ty.setUp ? 'masterData.enterpriseTypes.modal.editTitle' : 'masterData.enterpriseTypes.modal.setUpTitle', { code: ty.code }), body, FOOT('', r('common.save'), 'etsave'), '', m.confirm);
  }
  function addOptions(m) {
    var have = {};
    docsOfType(m.code).filter(function (d) { return d.app === m.app; }).forEach(function (d) { have[d.doc] = 1; });
    var g = gByCode('DOCUMENT_TYPE');
    return (g ? itemsOf(g) : []).filter(function (i) { return !i.discontinued && !have[i.paramCode] && match(m.q, i.paramCode, i.nameEn, i.nameLo); });
  }
  function mEtAdd(m) {
    var ty = tOf(m.code), opts = addOptions(m), codes = Object.keys(m.sel), n = codes.length;
    var rows = opts.map(function (o) {
      var on = Object.prototype.hasOwnProperty.call(m.sel, o.paramCode);
      return '<div class="rw-adrow"><label class="rw-ckl"><input type="checkbox" class="rw-cb" data-rwchg="adtog" data-c="' + esc(o.paramCode) + '"' + (on ? ' checked' : '') + '><span class="rw-two"><span class="rw-s125 rw-ink">' + esc(o.nameEn) + '</span><span class="num rw-cap">' + esc(o.paramCode) + '</span></span></label>' +
        (on ? '<label class="rw-ckl"><input type="checkbox" class="rw-cb" data-rwchg="admand" data-c="' + esc(o.paramCode) + '" aria-label="' + r('masterData.enterpriseTypes.addModal.mandatoryFor', { name: o.nameEn }) + '"' + (m.sel[o.paramCode] ? ' checked' : '') + '>' + r('masterData.enterpriseTypes.documents.mandatory') + '</label>' : '') + '</div>';
    }).join('');
    var body = '<div class="rw-s12 rw-ink2" style="margin-bottom:8px">' + r('masterData.enterpriseTypes.addModal.subtitle', { type: ty.nameEn, application: t('rwSet.masterData.enterpriseTypes.tabs.' + m.app) }) + '</div>' +
      searchIn('m.q', m.q || '', r('masterData.enterpriseTypes.addModal.search')) +
      '<div class="rw-adlist">' + (opts.length ? rows : '<div class="rw-gempty"><b>' + r(String(m.q || '').trim() ? 'masterData.enterpriseTypes.addModal.noMatch' : 'masterData.enterpriseTypes.addModal.allListed') + '</b></div>') + '</div>';
    var foot = '<span class="rw-s12 rw-mut">' + (n === 0 ? r('masterData.enterpriseTypes.addModal.selectHint') : rn('masterData.enterpriseTypes.addModal.selected', n)) + '</span>' +
      '<span class="rw-fa">' + btn(r('common.cancel'), '', { attrs: 'data-close' }) + btn(r('masterData.enterpriseTypes.addModal.ok'), 'adsave', { pri: 1, dis: n === 0 }) + '</span>';
    return frame(r('masterData.enterpriseTypes.addModal.title'), body, foot, 'rw-w520', m.confirm);
  }
  var _vModal = vModal;
  vModal = function () {
    var m = S.modal;
    if (!m || ['rwpg', 'rwpi', 'rwconf', 'rwetedit', 'rwetadd'].indexOf(m.type) < 0) return _vModal();
    ensure();
    if (m.type === 'rwpg') return mGroup(m);
    if (m.type === 'rwpi') return mItem(m);
    if (m.type === 'rwetedit') return mEtEdit(m);
    if (m.type === 'rwetadd') return mEtAdd(m);
    return '<div class="veil" id="veil">' + confirmModal(m.confirm) + '</div>';
  };

  /* ---------- actions ---------- */
  function ok(path, v) { toast(r(path, v), '', true); }
  function newItemModal(g, it) {
    var next = Math.max.apply(null, [0].concat(itemsOf(g).map(function (x) { return x.sortOrder; }))) + 1;
    return { type: 'rwpi', gid: g.groupId, pid: it ? it.paramId : null, errs: {},
      v: { paramCode: it ? it.paramCode : '', nameLo: it ? it.nameLo : '', nameEn: it ? it.nameEn : '', sortOrder: String(it ? it.sortOrder : next), specialPurpose: it ? it.specialPurpose : '' } };
  }
  function etEditModal(ty) { return { type: 'rwetedit', code: ty.code, errs: {}, v: { formCode: ty.formCode || '', isActive: ty.setUp ? ty.isActive : true } }; }
  function commitEt(m) {
    var ty = tOf(m.code);
    ty.formCode = m.v.formCode; ty.isActive = !!m.v.isActive; ty.setUp = true;
    ok('masterData.enterpriseTypes.messages.saved'); S.modal = null;
  }
  var ACT = {
    clr: function (el) { var f = INP[el.dataset.n]; if (f) f(''); },
    /* Parameters */
    gsel: function (el) { var p = ensure().p; p.group = el.dataset.c; p.q = ''; p.status = 'all'; },
    gnew: function () { S.modal = { type: 'rwpg', gid: null, errs: {}, v: { groupCode: '', nameLo: '', nameEn: '' } }; },
    gedit: function () { var g = gByCode(ensure().p.group); S.modal = { type: 'rwpg', gid: g.groupId, errs: {}, v: { groupCode: g.groupCode, nameLo: g.nameLo, nameEn: g.nameEn } }; },
    gsave: function () {
      var R = ensure(), m = S.modal, g = m.gid ? gById(m.gid) : null, v = m.v, e = {};
      var nl = v.nameLo.trim(), ne = v.nameEn.trim();
      if (!g) {
        if (!v.groupCode) e.groupCode = r('masterData.params.groupModal.codeRequired');
        else if (!/^[A-Z0-9_]+$/.test(v.groupCode)) e.groupCode = r('masterData.params.groupModal.codeHintNew');
        else if (gByCode(v.groupCode)) e.groupCode = r('masterData.params.groupModal.codeDuplicate');
      }
      if (!nl) e.nameLo = r('masterData.params.itemModal.nameLoRequired'); else if (nl.length > NAME_MAX) e.nameLo = r('masterData.params.errors.nameTooLong');
      if (!ne) e.nameEn = r('masterData.params.itemModal.nameEnRequired'); else if (ne.length > NAME_MAX) e.nameEn = r('masterData.params.errors.nameTooLong');
      if (Object.keys(e).length) { m.errs = e; return; }
      if (g) { g.nameLo = nl; g.nameEn = ne; }
      else {
        R.groups.push({ groupId: 'g' + (++R.seq), groupCode: v.groupCode, nameLo: nl, nameEn: ne, createdBy: CREATOR });
        R.p.group = v.groupCode; R.p.q = ''; R.p.status = 'all';
      }
      ok('masterData.params.messages.groupSaved'); S.modal = null;
    },
    gdel: function () { S.modal.confirm = { kind: 'gdel', id: S.modal.gid }; },
    iadd: function () { S.modal = newItemModal(gByCode(ensure().p.group), null); },
    iedit: function (el) { var it = pById(el.dataset.id); S.modal = newItemModal(gById(it.groupId), it); },
    irest: function (el) { S.modal = { type: 'rwconf', confirm: { kind: 'irest', id: el.dataset.id } }; },
    idisc: function () { S.modal.confirm = { kind: 'idisc', id: S.modal.pid }; },
    isave: function () {
      var R = ensure(), m = S.modal, g = gById(m.gid), it = m.pid ? pById(m.pid) : null, v = m.v, e = {};
      var nl = v.nameLo.trim(), ne = v.nameEn.trim(), sys = it && isSys(it);
      if (!it) {
        if (!v.paramCode.trim()) e.paramCode = r('masterData.params.itemModal.codeRequired');
        else if (!/^[A-Z0-9_]+$/.test(v.paramCode)) e.paramCode = r('masterData.params.errors.codeFormat');
        else {
          var clash = itemsOf(g).filter(function (x) { return x.paramCode === v.paramCode; })[0];
          if (clash) e.paramCode = r(clash.discontinued ? 'masterData.params.itemModal.codeDiscontinued' : 'masterData.params.itemModal.codeDuplicate', { group: g.groupCode });
        }
      }
      if (!nl) e.nameLo = r('masterData.params.itemModal.nameLoRequired'); else if (nl.length > NAME_MAX) e.nameLo = r('masterData.params.errors.nameTooLong');
      if (!ne) e.nameEn = r('masterData.params.itemModal.nameEnRequired'); else if (ne.length > NAME_MAX) e.nameEn = r('masterData.params.errors.nameTooLong');
      var so = String(v.sortOrder).trim() === '' ? null : Math.round(Number(v.sortOrder));
      if (!sys && so !== null && (isNaN(so) || so < 0)) e.sortOrder = r('masterData.params.errors.sortOrderMin');
      var sp = String(v.specialPurpose || '').trim();
      if (!sys && sp.length > TAGS_MAX) e.specialPurpose = r('masterData.params.errors.specialPurposeTooLong');
      if (Object.keys(e).length) { m.errs = e; return; }
      var next = Math.max.apply(null, [0].concat(itemsOf(g).map(function (x) { return x.sortOrder; }))) + 1;
      if (it) { it.nameLo = nl; it.nameEn = ne; if (!sys) { it.sortOrder = so === null ? next : so; it.specialPurpose = sp; } }
      else R.items.push({ paramId: 'p' + (++R.seq), groupId: g.groupId, paramCode: v.paramCode, nameLo: nl, nameEn: ne, sortOrder: so === null ? next : so, specialPurpose: sp, discontinued: false, createdBy: CREATOR });
      ok('masterData.params.messages.itemSaved'); S.modal = null;
    },
    pstat: function (el) { ensure().p.status = el.dataset.v; },
    /* Enterprise Types */
    etsel: function (el) { var E = ensure().et; E.sel = el.dataset.c; },
    etab: function (el) { ensure().et.app = el.dataset.v; },
    etedit: function () { S.modal = etEditModal(tOf(ensure().et.sel)); },
    etsave: function () {
      var m = S.modal, ty = tOf(m.code);
      if (!m.v.formCode) { m.errs = { formCode: r('masterData.enterpriseTypes.modal.formRequired') }; return; }
      if (ty.setUp && ty.isActive && !m.v.isActive && docsOfType(ty.code).length > 0) { m.confirm = { kind: 'deact', id: ty.code }; return; }
      commitEt(m);
    },
    etadd: function () { var E = ensure().et; S.modal = { type: 'rwetadd', code: E.sel, app: E.app, q: '', sel: {} }; },
    reqset: function (el) {
      var d = ensure().docs.filter(function (x) { return x.reqId === el.dataset.id; })[0], mand = el.dataset.v === 'mandatory';
      if (d && d.mandatory !== mand) { d.mandatory = mand; ok('masterData.enterpriseTypes.messages.requirementUpdated'); }
    },
    rmdoc: function (el) { S.modal = { type: 'rwconf', confirm: { kind: 'rmdoc', id: el.dataset.id } }; },
    adsave: function () {
      var R = ensure(), m = S.modal, codes = Object.keys(m.sel);
      if (!codes.length) return;
      codes.forEach(function (c) { R.docs.push({ reqId: 'r' + (++R.seq), type: m.code, app: m.app, doc: c, mandatory: !!m.sel[c] }); });
      toast(rn('masterData.enterpriseTypes.messages.documentsAdded', codes.length), '', true); S.modal = null;
    },
    /* confirm dialogs */
    ccx: function () { if (S.modal.type === 'rwconf') S.modal = null; else S.modal.confirm = null; },
    cok: function () {
      var R = ensure(), m = S.modal, c = m.confirm, g, it;
      if (c.kind === 'gdel') {
        g = gById(c.id);
        R.items = R.items.filter(function (x) { return x.groupId !== g.groupId; });
        R.groups = R.groups.filter(function (x) { return x !== g; });
        R.p.group = R.groups.length ? R.groups[0].groupCode : null; R.p.q = ''; R.p.status = 'all';
        ok('masterData.params.messages.groupDeleted');
      } else if (c.kind === 'idisc') { pById(c.id).discontinued = true; ok('masterData.params.messages.itemDiscontinued'); }
      else if (c.kind === 'irest') { pById(c.id).discontinued = false; ok('masterData.params.messages.itemRestored'); }
      else if (c.kind === 'deact') { commitEt(m); return; }
      else { R.docs = R.docs.filter(function (x) { return x.reqId !== c.id; }); ok('masterData.enterpriseTypes.messages.documentRemoved'); }
      S.modal = null;
    }
  };
  var INP = {
    'p.gq': function (v) { ensure().p.gq = v; },
    'p.q': function (v) { ensure().p.q = v; },
    'm.q': function (v) { S.modal.q = v; }
  };
  var CHG = {
    adtog: function (el) { var m = S.modal, c = el.dataset.c; if (el.checked) m.sel[c] = true; else delete m.sel[c]; },
    admand: function (el) { S.modal.sel[el.dataset.c] = el.checked; }
  };
  var KEEP = ['.rw-glist', '.rw-adlist', '.rwmodal:not(.rwconfirm)'];
  function rr(focusId, pos) {   // re-render, keeping inner scroll positions (+ the caret of a live text input)
    var keep = KEEP.map(function (s) { var e = document.querySelector(s); return e ? [s, e.scrollTop, e.scrollLeft] : null; }).filter(Boolean);
    render();
    keep.forEach(function (k) { var e = document.querySelector(k[0]); if (e) { e.scrollTop = k[1]; e.scrollLeft = k[2]; } });
    if (focusId) { var n = document.getElementById(focusId); if (n) { n.focus(); try { n.setSelectionRange(pos, pos); } catch (x) { /* number / radio */ } } }
  }


  var _bind = bind;
  bind = function () {
    _bind();
    var each = function (sel, fn) { document.querySelectorAll(sel).forEach(fn); };
    each('[data-rwa]', function (el) {
      el.onclick = function (ev) { ev.stopPropagation(); var f = ACT[el.dataset.rwa]; if (f && f(el, ev) !== false) rr(); };
      if (el.tagName === 'TR') el.onkeydown = function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); el.onclick(ev); } };
    });
    each('[data-rwin]', function (el) {
      el.oninput = function () { var f = INP[el.dataset.rwin], pos = el.selectionStart; if (f) f(el.value); rr(el.id, pos); };
    });
    each('[data-rwf]', function (el) {
      var set = function () {
        var m = S.modal, k = el.dataset.rwf, v = el.value;
        if (!m || !m.v) return;
        if (k === 'groupCode') v = v.toUpperCase().replace(/\s+/g, '_'); else if (k === 'paramCode') v = v.toUpperCase();
        if (v !== el.value) { var pos = el.selectionStart; el.value = v; try { el.setSelectionRange(pos, pos); } catch (x) { /* ignore */ } }
        m.v[k] = v;
      };
      el[el.tagName === 'SELECT' ? 'onchange' : 'oninput'] = set;
    });
    each('[data-rwr]', function (el) { el.onchange = function () { if (S.modal && S.modal.v) S.modal.v[el.dataset.rwr] = el.value === '1'; }; });
    if (S.view === 'set' && S.apilog) alBind();   // 15/12 DEC-375 API Log filter
    each('[data-rwchg]', function (el) { el.onchange = function () { var f = CHG[el.dataset.rwchg]; if (f) { f(el); rr(); } }; });
  };
  /* screen index helper (tools/demo-mockup/screens/admin-settings.states.js): window.__rcmsRwSet.open(S0, kind, a, b) */
  window.__rcmsRwSet = {
    open: function (S0, kind, a, b) {
      var R = ensure(), it;
      S.setTab = kind.indexOf('p') === 0 ? 'param' : 'enttype';
      if (kind === 'p-select') { R.p.group = a; R.p.q = ''; R.p.status = 'all'; }
      else if (kind === 'pitem-edit') { R.p.group = a; it = param(a, b); S.modal = newItemModal(gByCode(a), it); }
      else if (kind === 'et-select') { R.et.sel = a; if (b) R.et.app = b; }
      else if (kind === 'et-add') { R.et.sel = a; R.et.app = b || 'NEW'; ACT.etadd(); }
    }
  };
  (window.__rcmsRv = window.__rcmsRv || {}).rwInit = rwInit;
  window.__rcmsRv.subFee = function () { return Number(ensure().subFee) || 0; };   // DEC-253, read by shared/declare-form.js (no admin UI since DEC-303: stays 0 unless a state sets S.rwset.subFee)   // S.rwset is re-created by reset() / clearCache() (data/seed.js)
})();


// ==== from patches/zzzzzzzzzzzzzzzzzzzzzzzz-fee-slips-2026-11-18.js (part) ====
/* Shared patch: Owner invoice titles of the APB system fees (DEC-204). The Fee Schedule page that showed the System fees card is gone (DEC-303); the amounts live in the Owner invoices.
   (19/11: the Checker / Approver "Fee slips" menu, view and review modal were removed - APB fees are paid by QR direct to APB inside the system, no slip upload.
   The file keeps its name only because of the paired .css, whose fs-* look penalty-proofs reuses.)
   window.__rcmsFeeSlips.invTitle = {reg, erc} {lo,en} titles read by screens.js owner-invoices-system-fees.
   @vars: D
*/
(function () {
  'use strict';
  Object.assign(D.en, { sfInvReg: 'Owner registration fee', sfInvErc: 'E-receipt' });
  Object.assign(D.lo, { sfInvReg: 'ຄ່າລົງທະບຽນເຈົ້າຂອງ', sfInvErc: 'ໃບຮັບເງິນເອເລັກໂຕຣນິກ' });
  /* the Owner-side invoice titles are read with L({lo,en}) from D at seed time, so keep both texts here too */
  window.__rcmsFeeSlips = { invTitle: { reg: { lo: D.lo.sfInvReg, en: D.en.sfInvReg }, erc: { lo: D.lo.sfInvErc, en: D.en.sfInvErc } } };

})();
