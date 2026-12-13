<script setup>
import PaginatorComponent from '@/components/PaginatorComponent.vue'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  MoreHorizontal,
  ChevronsUpDown,
  Trash2,
  Image,
  Pencil,
  Plus,
  Funnel,
  Search,
} from '@lucide/vue'
import { onMounted, ref, watch, computed, onUnmounted } from 'vue'
import { Field, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useInventoryStore } from '@/stores/InventoryStore'
import { storeToRefs } from 'pinia'
import { useRoute, useRouter } from 'vue-router'
import { useWarehouseStore } from '@/stores/WarehouseStore'
import { toast } from 'vue-sonner'

const searchQuery = ref('')
const searchDebounce = ref('')
const totalPages = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const route = useRoute()
const router = useRouter()
const inventoryStore = useInventoryStore()
const warehouseStore = useWarehouseStore()
const { items, makes, loading, error } = storeToRefs(inventoryStore)
const { warehouses } = storeToRefs(warehouseStore)
const { fetchItems, fetchMakes, bulkCreateItems } = inventoryStore
const { fetchWarehouses } = warehouseStore
const makeFilter = ref()
const makeFilterOptions = computed(() => {
  return [
    { label: 'All', value: 'all' },
    ...makes.value.map((make) => ({
      label: make.make_name,
      value: make.make_id,
    })),
  ]
})

const modelFilter = ref()
const modelFilterOptions = computed(() => {
  return [
    { label: 'All', value: 'all' },
    ...makes.value.flatMap((make) => {
      return make.car_models.map((model) => {
        return {
          label: model.car_model_name,
          value: model.car_model_id,
        }
      })
    }),
  ]
})

const yearRangeFilterPopover = ref(false)
const yearRangeFilter = ref([2020, new Date().getFullYear()])

const warehousePopoverOpen = ref(false)
const searchWarehouse = ref('')
const filteredWarehouses = computed(() => {
  return warehouses.value.filter((w) =>
    w.warehouse_name.toUpperCase().includes(searchWarehouse.value.toUpperCase()),
  )
})

const bayPopoverOpen = ref(false)
const searchBay = ref('')
const filteredBays = computed(() => {
  if (!locationForm.value.warehouse) return []

  const availableBays = warehouses.value.find(
    (w) => w.warehouse_name === locationForm.value.warehouse,
  ).bays

  return availableBays.filter((b) =>
    b.bay_name.toUpperCase().includes(searchBay.value.toUpperCase()),
  )
})

const shelfPopoverOpen = ref(false)
const searchShelf = ref('')
const filteredShelves = computed(() => {
  if (!locationForm.value.bay) return []

  const availableShelves = filteredBays.value.find(
    (b) => b.bay_name === locationForm.value.bay,
  ).shelves

  return availableShelves.filter((s) =>
    s.shelf_name.toUpperCase().includes(searchShelf.value.toUpperCase()),
  )
})

const makePopoverOpen = ref(false)
const searchMake = ref('')
const filteredMakes = computed(() => {
  return makes.value.filter((m) =>
    m.make_name.toUpperCase().includes(searchMake.value.toUpperCase()),
  )
})

const carModelPopoverOpen = ref(false)
const searchCarModel = ref('')
const filteredCarModels = computed(() => {
  if (itemForm.value.make.length === 0) return []
  const availableCarModels = makes.value.find((m) => m.make_name === itemForm.value.make).car_models

  return availableCarModels.filter((m) =>
    m.car_model_name.toUpperCase().includes(searchCarModel.value.toUpperCase()),
  )
})

const yearRangePopoverOpen = ref(false)
const yearRange = computed(() => {
  if (itemForm.value.carModel.length === 0) return []
  const availableYears = filteredCarModels.value.find(
    (m) => m.car_model_name === itemForm.value.carModel,
  ).years
  return [availableYears[0].year_name, availableYears[availableYears.length - 1].year_name]
})

const fileInputKey = ref(0)
const itemImageUrl = ref('')

const showItemForm = ref(false)
const showLocationForm = ref(false)

const locationForm = ref({
  warehouse: '',
  bay: '',
  shelf: '',
})

const itemForm = ref({
  itemName: '',
  itemNameKhmer: '',
  itemCode: '',
  itemStockQuantity: 0,
  make: '',
  carModel: '',
  yearRange: [],
  buyingPrice: 0,
  sellingPrice: 0,
  itemImage: null,
})

const itemsToAssign = ref([])
const showAssignedItems = ref(false)

const syncFiltersToUrl = () => {
  const allQueries = route.query
  currentPage.value = allQueries.currentPage ?? 1
  searchQuery.value = allQueries.searchQuery ?? ''
  pageSize.value = allQueries.pageSize ? allQueries.pageSize : pageSize.value
  makeFilter.value = allQueries.make ? allQueries.make : makeFilter.value
  modelFilter.value = allQueries.model ? Number(allQueries.model) : modelFilter.value
  yearRangeFilter.value =
    allQueries.yearRange && Array.isArray(allQueries.yearRange)
      ? allQueries.yearRange.map((year) => {
          return Number(year)
        })
      : yearRangeFilter.value
}

const handleSearch = async () => {
  router.replace({
    query: {
      ...route.query,
      page: 1,
      searchQuery: !searchQuery.value.trim() ? undefined : searchQuery.value.trim(),
    },
  })
}

const goToItem = (value) => {
  router.push(`/items/${value}`)
}

const handleResetLocationForm = () => {
  locationForm.value = {
    warehouse: '',
    bay: '',
    shelf: '',
  }
}

const handleResetForm = () => {
  fileInputKey.value++
  itemForm.value = {
    itemName: '',
    itemNameKhmer: '',
    itemCode: '',
    itemStockQuantity: 0,
    make: '',
    carModel: '',
    yearRange: [],
    itemImage: null,
  }
}

const handleAddMoreItems = () => {
  if (!validateItemFields(itemForm.value)) {
    return
  }
  itemForm.value = {
    ...itemForm.value,
    itemImagePopoverOpen: false,
  }

  itemsToAssign.value.push(itemForm.value)

  handleResetForm()
}

const handleFileChange = (event) => {
  itemForm.value.itemImage = event.target.files[0] || null
}

const setItemImageUrl = (image) => {
  if (!image) return
  itemImageUrl.value = ''
  URL.revokeObjectURL(itemImageUrl.value)
  itemImageUrl.value = URL.createObjectURL(image)
}

const removeItem = (index) => {
  itemsToAssign.value.splice(index, 1)
}

const editItem = (index) => {
  itemForm.value = itemsToAssign.value[index]
  removeItem(index)
}

const copyItem = (index) => {
  itemForm.value = itemsToAssign.value[index]
}

const validateLocationForm = () => {
  try {
    if (Object.entries(locationForm.value).some(([key, value]) => !value)) {
      throw new Error('Please fill in all the fields in the location form.')
    }

    return true
  } catch (err) {
    toast.error('Validation failed', {
      description: err.message,
      position: 'top-center',
    })

    return false
  }
}

const validateItemFields = (item) => {
  try {
    // Validate all string fields
    const isEmpty = Object.values(item).some((i) => {
      return i?.length === 0 || null
    })
    if (isEmpty) throw new Error('All fields must be filled')

    // Validate stock quantity
    if (item.itemStockQuantity < 0) throw new Error("Stock quantity can't be negative")

    // Validate file size
    const maxFileSize = 1024 * 1024 * 5 // in 5 MB
    const allowedMimeTypes = ['image/jpg', 'image/jpeg', 'image/png', 'image/avif']
    if (item.itemImage) {
      if (item.itemImage.size > maxFileSize) throw new Error('File size is too large')
      if (!allowedMimeTypes.includes(item.itemImage.type)) throw new Error('Invalid mime type')
    }

    toast.success('Item added successfully', {
      description: 'Item successfully added to the queue',
      position: 'top-center',
    })

    return true
  } catch (err) {
    console.error(err.message)
    toast.error('Validation failed', {
      description: err.message || 'Atleast one item validation failed',
      position: 'top-center',
    })
    return false
  }
}

const expandYearRange = (yearRange) => {
  const start = yearRange[0]
  const end = yearRange[1]
  const expandedYearRange = []

  for (let i = start; i <= end; i++) {
    expandedYearRange.push(i)
  }

  return expandedYearRange
}

const toPayload = (items, location) => {
  const formData = new FormData()

  items.forEach((item, index) => {
    formData.append(`items[${index}][nameEn]`, item.itemName)
    formData.append(`items[${index}][nameKh]`, item.itemNameKhmer ?? '')
    formData.append(`items[${index}][code]`, item.itemCode)
    formData.append(`items[${index}][buying_price]`, item.buyingPrice)
    formData.append(`items[${index}][selling_price]`, item.sellingPrice)
    formData.append(`items[${index}][make]`, item.make)
    formData.append(`items[${index}][model]`, item.carModel)
    formData.append(`items[${index}][stock_quantity]`, item.itemStockQuantity)

    if (item.itemImage) formData.append(`items[${index}][item_image]`, item.itemImage)

    expandYearRange(item.yearRange).forEach((year, yIndex) => {
      formData.append(`items[${index}][yearRange][${yIndex}]`, year)
    })
    Object.entries(location).forEach(([key, value]) => {
      formData.append(`items[${index}][${key}]`, value)
    })
  })

  formData.append('method', 'POST')

  return formData
}

const handleSubmitItems = async () => {
  try {
    const payload = toPayload(itemsToAssign.value, locationForm.value)
    await bulkCreateItems(payload)
  } catch (err) {
    // Handle error if needed
  } finally {
    handleResetLocationForm()
    handleResetForm()
    itemsToAssign.value = []
    showAssignedItems.value = false
    await fetchItems({}, true) // Fetch up to date items while scout works
  }
}

async function loadItems(params = {}) {
  try {
    const result = await fetchItems({
      ...params,
      make: params.make === 'all' ? undefined : params.make,
      model: params.model === 'all' ? undefined : params.model,
    })
    totalPages.value = result.meta.pagination.total_pages ?? 1
  } catch (err) {
    console.error(err)
  }
}

function handleFilterYearRange() {
  router.push({
    query: {
      ...route.query,
      yearRange: yearRangeFilter.value,
    },
  })
}

function formatYearRange(yearRange) {
  return `From ${yearRange[0]} to ${yearRange[1]}`
}

watch(makeFilter, () => {
  router.push({
    query: {
      ...route.query,
      page: 1,
      make: makeFilter.value,
    },
  })
})

watch(modelFilter, () => {
  router.push({
    query: {
      ...route.query,
      page: 1,
      model: modelFilter.value,
    },
  })
})

watch(searchQuery, () => {
  if (searchDebounce.value) clearTimeout(searchDebounce.value)

  searchDebounce.value = setTimeout(() => {
    handleSearch()
  }, 500)
})

watch(
  () => route.params,
  () => {
    currentPage.value = parseInt(route.query.page) || 1
    pageSize.value = parseInt(route.query.limit) || 10

    loadItems({
      ...route.query,
    })
  },
  { deep: true },
)

onMounted(() => {
  syncFiltersToUrl()
  fetchMakes()
  loadItems({
    ...route.query,
  })
})

onUnmounted(() => {
  if (!itemForm.value.itemImage || itemImageUrl.value.length !== 0) {
    URL.revokeObjectURL(itemImageUrl.value)
  }
})
</script>

<template>
  <Card class="max-w-7xl mx-auto overflow-scroll my-5">
    <CardHeader class="text-2xl font-bold text-primary">Inventory List</CardHeader>

    <CardContent>
      <div class="flex flex-row flex-wrap justify-between items-center my-5 gap-2">
        <div class="relative w-1/4">
          <Search class="absolute top-0 right-2 translate-y-1/2 w-4 h-4 text-gray-500" />
          <Input
            type="text"
            v-model="searchQuery"
            placeholder="search..."
            @input:v-model="(e) => (searchQuery = e.target.value)"
          />
        </div>

        <Dialog v-model:open="showItemForm">
          <DialogTrigger asChild>
            <Button
              variant="default"
              class="cursor-pointer"
              @click="
                () => {
                  showLocationForm = true
                  if (!warehouses || warehouses.length === 0) fetchWarehouses()
                }
              "
              >Add Item</Button
            >
          </DialogTrigger>

          <DialogContent class="min-w-[90vw] max-h-[70vh] overflow-auto">
            <DialogHeader>
              <DialogTitle> Add a new item </DialogTitle>
              <DialogDescription>
                Fill in the form below to add a new item to the inventory
              </DialogDescription>
            </DialogHeader>
            <FieldSet>
              <FieldGroup
                class="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-6"
                v-if="showLocationForm"
              >
                <Field>
                  <FieldLabel for="warehouse">Warehouse</FieldLabel>
                  <Popover id="warehouse" v-model:open="warehousePopoverOpen">
                    <PopoverTrigger asChild>
                      <Button variant="outline" role="combobox" class="w-full justify-between">
                        {{ locationForm.warehouse || 'Select Warehouse' }}
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-full p-0">
                      <div class="p-2 border-b">
                        <Input
                          type="text"
                          placeholder="Search warehouse..."
                          v-model="searchWarehouse"
                          autofocus
                        />
                      </div>
                      <ScrollArea class="max-h-60 overflow-y-auto">
                        <div
                          v-for="w in filteredWarehouses"
                          :key="w.warehouse_id"
                          class="px-3 py-2 cursor-pointer hover:bg-accent text-sm"
                          @click="
                            () => {
                              locationForm.warehouse = w.warehouse_name
                              locationForm.bay = ''
                              locationForm.shelf = ''
                              warehousePopoverOpen = false
                            }
                          "
                        >
                          {{ w.warehouse_name }}
                        </div>
                        <div
                          v-if="!filteredWarehouses.length"
                          class="px-3 py-2 text-sm text-muted-foreground"
                        >
                          No warehouse found.
                        </div>
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                </Field>

                <Field>
                  <FieldLabel for="bay">Bay</FieldLabel>
                  <Popover id="bay" v-model:open="bayPopoverOpen">
                    <PopoverTrigger asChild :disabled="!locationForm.warehouse">
                      <Button variant="outline" role="combobox" class="w-full justify-between">
                        {{ locationForm.bay || 'Select Bay' }}
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-full p-0">
                      <div class="p-2 border-b">
                        <Input
                          type="text"
                          placeholder="Search bay..."
                          v-model="searchBay"
                          autofocus
                        />
                      </div>
                      <ScrollArea class="max-h-60 overflow-y-auto">
                        <div
                          v-for="b in filteredBays"
                          :key="b.bay_id"
                          class="px-3 py-2 cursor-pointer hover:bg-accent text-sm"
                          @click="
                            () => {
                              locationForm.bay = b.bay_name
                              locationForm.shelf = ''
                              bayPopoverOpen = false
                            }
                          "
                        >
                          {{ b.bay_name }}
                        </div>
                        <div
                          v-if="!filteredBays.length"
                          class="px-3 py-2 text-sm text-muted-foreground"
                        >
                          No bay found.
                        </div>
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                </Field>
                <!---->
                <!-- <Field> -->
                <!--   <FieldLabel for="bay">Bay</FieldLabel> -->
                <!--   <Input -->
                <!--     class="text-sm" -->
                <!--     id="bay" -->
                <!--     type="text" -->
                <!--     placeholder="Enter bay name..." -->
                <!--     v-model="locationForm.bay" -->
                <!--     @input:v-model="(e) => (locationForm.bay = e.target.value)" -->
                <!--   /> -->
                <!-- </Field> -->

                <Field>
                  <FieldLabel for="shelf">shelf</FieldLabel>
                  <Popover id="shelf" v-model:open="shelfPopoverOpen">
                    <PopoverTrigger asChild :disabled="!locationForm.bay">
                      <Button variant="outline" role="combobox" class="w-full justify-between">
                        {{ locationForm.shelf || 'Select Shelf' }}
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-full p-0">
                      <div class="p-2 border-b">
                        <Input
                          type="text"
                          placeholder="Search shelf..."
                          v-model="searchShelf"
                          autofocus
                        />
                      </div>
                      <ScrollArea class="max-h-60 overflow-y-auto">
                        <div
                          v-for="s in filteredShelves"
                          :key="s.shelf_id"
                          class="px-3 py-2 cursor-pointer hover:bg-accent text-sm"
                          @click="
                            () => {
                              locationForm.shelf = s.shelf_name
                              shelfPopoverOpen = false
                            }
                          "
                        >
                          {{ s.shelf_name }}
                        </div>
                        <div
                          v-if="!filteredShelves.length"
                          class="px-3 py-2 text-sm text-muted-foreground"
                        >
                          No shelf found.
                        </div>
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                </Field>
                <!-- <Field> -->
                <!--   <FieldLabel for="shelf">Shelf</FieldLabel> -->
                <!--   <Input -->
                <!--     class="text-sm" -->
                <!--     id="shelf" -->
                <!--     type="text" -->
                <!--     placeholder="Enter shelf name..." -->
                <!--     v-model="locationForm.shelf" -->
                <!--     @input:v-model="(e) => (locationForm.shelf = e.target.value)" -->
                <!--   /> -->
                <!-- </Field> -->

                <Field class="col-span-full grid grid-cols-1 sm:grid-cols-2">
                  <Button
                    class="cursor-pointer"
                    variant="outline"
                    @click="handleResetLocationForm"
                    type="button"
                  >
                    Reset
                  </Button>
                  <Button
                    variant="default"
                    type="button"
                    class="cursor-pointer"
                    @click="
                      () => {
                        if (validateLocationForm()) {
                          showLocationForm = false
                          if (!makes || makes.length === 0) fetchMakes()
                        }
                      }
                    "
                  >
                    Next
                  </Button>
                </Field>
              </FieldGroup>

              <FieldGroup class="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-6" v-else>
                <Field>
                  <FieldLabel for="itemName">Name (EN)</FieldLabel>
                  <Input
                    class="text-sm"
                    id="itemName"
                    type="text"
                    placeholder="Enter item name..."
                    v-model="itemForm.itemName"
                    @input:v-model="(e) => (itemForm.itemName = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="itemNameKhmer">Name (KH)</FieldLabel>
                  <Input
                    class="text-sm"
                    id="itemNameKhmer"
                    type="text"
                    placeholder="សូមបញ្ចូលឈ្មោះ......"
                    v-model="itemForm.itemNameKhmer"
                    @input:v-model="(e) => (itemForm.itemNameKhmer = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="itemCode">Replace Code</FieldLabel>
                  <Input
                    class="text-sm"
                    id="itemCode"
                    type="text"
                    placeholder="Enter item code..."
                    v-model="itemForm.itemCode"
                    @input:v-model="(e) => (itemForm.itemCode = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="itemStockQuantity">Stock Quantity</FieldLabel>
                  <Input
                    class="text-sm"
                    id="itemStockQuantity"
                    type="number"
                    :min="0"
                    placeholder="Enter stock quantity..."
                    v-model="itemForm.itemStockQuantity"
                    @input:v-model="(e) => (itemForm.itemStockQuantity = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="buyingPrice">Buying Price (USD)</FieldLabel>
                  <Input
                    class="text-sm"
                    id="buyingPrice"
                    type="number"
                    placeholder="Enter buying price..."
                    v-model="itemForm.buyingPrice"
                    @input:v-model="(e) => (itemForm.buyingPrice = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="sellingPrice">Selling Price (USD)</FieldLabel>
                  <Input
                    class="text-sm"
                    id="sellingPrice"
                    type="number"
                    placeholder="Enter selling price..."
                    v-model="itemForm.sellingPrice"
                    @input:v-model="(e) => (itemForm.sellingPrice = e.target.value)"
                  />
                </Field>

                <!-- Car make -->
                <Field>
                  <FieldLabel for="itemMake">Make</FieldLabel>
                  <Popover id="itemMake" v-model:open="makePopoverOpen">
                    <PopoverTrigger as-child>
                      <Button variant="outline" role="combobox" class="w-full justify-between">
                        {{ itemForm.make || 'Select make...' }}
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-full p-0">
                      <div class="p-2 border-b">
                        <Input
                          type="text"
                          placeholder="Search make..."
                          v-model="searchMake"
                          autofocus
                        />
                      </div>
                      <ScrollArea class="max-h-60 overflow-y-auto">
                        <div
                          v-for="m in filteredMakes"
                          :key="m.make_id"
                          class="px-3 py-2 cursor-pointer hover:bg-accent text-sm"
                          @click="
                            () => {
                              itemForm.make = m.make_name
                              itemForm.carModel = ''
                              itemForm.yearRange = yearRange
                              makePopoverOpen = false
                            }
                          "
                        >
                          {{ m.make_name }}
                        </div>
                        <div
                          v-if="!filteredMakes.length"
                          class="px-3 py-2 text-sm text-muted-foreground"
                        >
                          No make found.
                        </div>
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                </Field>

                <!-- Car model -->
                <Field>
                  <FieldLabel for="itemCarModel">Car Model</FieldLabel>
                  <Popover id="itemCarModel" v-model:open="carModelPopoverOpen">
                    <PopoverTrigger as-child :disabled="!itemForm.make">
                      <Button variant="outline" role="combobox" class="w-full justify-between">
                        {{ itemForm.carModel || 'Select car model...' }}
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent class="w-full p-0">
                      <div class="p-2 border-b">
                        <Input
                          type="text"
                          placeholder="Search car model..."
                          v-model="searchCarModel"
                          autofocus
                        />
                      </div>
                      <ScrollArea class="max-h-60 overflow-y-auto">
                        <div
                          v-for="m in filteredCarModels"
                          :key="m.car_model_name"
                          class="px-3 py-2 cursor-pointer hover:bg-accent text-sm"
                          @click="
                            () => {
                              itemForm.carModel = m.car_model_name
                              itemForm.yearRange = yearRange
                              carModelPopoverOpen = false
                            }
                          "
                        >
                          {{ m.car_model_name }}
                        </div>
                        <div
                          v-if="!filteredCarModels.length"
                          class="px-3 py-2 text-sm text-muted-foreground"
                        >
                          No car model found.
                        </div>
                      </ScrollArea>
                    </PopoverContent>
                  </Popover>
                </Field>

                <!-- Car year -->
                <Field>
                  <FieldLabel for="yearRange">Year</FieldLabel>
                  <Popover id="yearRange" v-model:open="yearRangePopoverOpen">
                    <PopoverTrigger asChild :disabled="!itemForm.carModel">
                      <Button variant="outline" role="combobox" class="w-full justify-between">
                        <span>
                          {{
                            itemForm.yearRange.length === 0
                              ? 'Select year range'
                              : itemForm.yearRange[0] + ' to ' + itemForm.yearRange[1]
                          }}
                        </span>
                        <ChevronsUpDown class="ml-2 h-4 w-4 shrink-0 opacity-50" />
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent>
                      <Slider
                        v-model="itemForm.yearRange"
                        :step="1"
                        :min="yearRange[0]"
                        :max="yearRange[1]"
                      ></Slider>

                      <div v-if="!yearRange.length" class="px-3 py-2 text-sm text-muted-foreground">
                        No year(s) found.
                      </div>
                    </PopoverContent>
                  </Popover>
                </Field>

                <Field>
                  <FieldLabel for="itemImage">Item Image</FieldLabel>
                  <Input
                    type="file"
                    id="itemImage"
                    :key="fileInputKey"
                    @change="handleFileChange"
                  />
                </Field>

                <Field class="col-span-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4">
                  <Button
                    class="cursor-pointer"
                    variant="outline"
                    @click="
                      () => {
                        showLocationForm = true
                      }
                    "
                    type="button"
                  >
                    Back
                  </Button>
                  <Button
                    class="cursor-pointer"
                    variant="outline"
                    @click="handleResetForm"
                    type="button"
                  >
                    Reset
                  </Button>
                  <Button
                    variant="secondary"
                    type="button"
                    class="cursor-pointer"
                    :class="{
                      'opacity-50': loading,
                    }"
                    :disabled="loading"
                    @click="handleAddMoreItems"
                  >
                    Add More Items
                  </Button>
                  <Button
                    class="cursor-pointer"
                    variant="default"
                    @click="() => (showAssignedItems = true)"
                    type="button"
                  >
                    Next
                  </Button>
                </Field>

                <div class="col-span-full h-36 overflow-auto">
                  <Table>
                    <TableHeader>
                      <TableRow class="bg-primary text-primary-foreground hover:bg-primary">
                        <TableHead>Name (EN)</TableHead>
                        <TableHead>Name (KH)</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Stock</TableHead>
                        <TableHead>Make</TableHead>
                        <TableHead>Model</TableHead>
                        <TableHead>Year</TableHead>
                        <TableHead>Buying Price</TableHead>
                        <TableHead>Selling Price</TableHead>
                        <TableHead class="text-center">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      <TableRow v-if="!itemsToAssign.length">
                        <TableCell
                          :colspan="10"
                          class="text-center text-muted-foreground py-6 hover:bg-background"
                        >
                          No items added yet.
                        </TableCell>
                      </TableRow>
                      <TableRow v-for="(item, index) in itemsToAssign" :key="index">
                        <TableCell>{{ item.itemName }}</TableCell>
                        <TableCell>{{ item.itemNameKhmer }}</TableCell>
                        <TableCell>
                          <Badge variant="secondary">{{ item.itemCode }}</Badge>
                        </TableCell>
                        <TableCell>{{ item.itemStockQuantity }}</TableCell>
                        <TableCell>{{ item.make }}</TableCell>
                        <TableCell>{{ item.carModel }}</TableCell>
                        <TableCell>{{ item.yearRange[0] }}–{{ item.yearRange[1] }}</TableCell>
                        <TableCell>${{ item.buyingPrice }}</TableCell>
                        <TableCell>${{ item.sellingPrice }}</TableCell>
                        <TableCell class="flex justify-center gap-x-2">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            class="h-8 w-8 cursor-pointer"
                            @click="copyItem(index)"
                          >
                            <Plus class="h-4 w-4 text-primary" />
                          </Button>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            class="h-8 w-8 cursor-pointer"
                            @click="editItem(index)"
                          >
                            <Pencil class="h-4 w-4 text-primary" />
                          </Button>

                          <Popover v-model:open="item.itemImagePopoverOpen">
                            <PopoverTrigger asChild>
                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                class="h-8 w-8 cursor-pointer"
                                @click="setItemImageUrl(item.itemImage)"
                              >
                                <Image class="h-4 w-4 text-primary" />
                              </Button>
                            </PopoverTrigger>
                            <PopoverContent>
                              <img
                                :src="itemImageUrl"
                                :alt="`Image of ${item.itemName}`"
                                class="object-cover w-full h-full"
                              />
                            </PopoverContent>
                          </Popover>

                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            class="h-8 w-8 cursor-pointer"
                            @click="removeItem(index)"
                          >
                            <Trash2 class="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </div>
              </FieldGroup>
            </FieldSet>
          </DialogContent>
        </Dialog>
      </div>

      <Dialog v-model:open="showAssignedItems">
        <DialogContent class="min-w-[80vw]">
          <DialogHeader>
            <DialogTitle>Assigned Items</DialogTitle>
            <DialogDescription class="flex flex-col">
              <span>Please confirm that all the items here are correct </span>
              <span class="font-bold text-md">
                {{
                  `Warehouse: ${locationForm.warehouse}  Bay: ${locationForm.bay}  Shelf: ${locationForm.shelf}`
                }}
              </span>
            </DialogDescription>
          </DialogHeader>

          <Table>
            <TableHeader>
              <TableRow class="bg-primary text-primary-foreground hover:bg-primary">
                <TableHead>Name (EN)</TableHead>
                <TableHead>Name (KH)</TableHead>
                <TableHead>Code</TableHead>
                <TableHead class="text-right">Stock</TableHead>
                <TableHead>Make</TableHead>
                <TableHead>Model</TableHead>
                <TableHead>Year</TableHead>
                <TableHead>Buying Price</TableHead>
                <TableHead>Selling Price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="!itemsToAssign.length">
                <TableCell
                  :colspan="10"
                  class="text-center text-muted-foreground py-6 hover:bg-background"
                >
                  No items added yet.
                </TableCell>
              </TableRow>
              <TableRow v-for="(item, index) in itemsToAssign" :key="index">
                <TableCell>{{ item.itemName }}</TableCell>
                <TableCell>{{ item.itemNameKhmer }}</TableCell>
                <TableCell>
                  <Badge variant="secondary">{{ item.itemCode }}</Badge>
                </TableCell>
                <TableCell class="text-right">{{ item.itemStockQuantity }}</TableCell>
                <TableCell>{{ item.make }}</TableCell>
                <TableCell>{{ item.carModel }}</TableCell>
                <TableCell>{{ item.yearRange[0] }}–{{ item.yearRange[1] }}</TableCell>
                <TableCell>${{ item.buyingPrice }}</TableCell>
                <TableCell>${{ item.sellingPrice }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <div class="flex justify-end">
            <Button type="button" @click="handleSubmitItems" class="w-full sm:max-w-48">
              Confirm Submission
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <!-- Filters -->
      <div class="flex flex-wrap gap-x-4 my-2">
        <!-- Make filter -->
        <Select v-model="makeFilter">
          <SelectTrigger>
            <Funnel />
            <SelectValue placeholder="All Makes" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem v-for="opt in makeFilterOptions" :key="opt.label" :value="opt.value">{{
              opt.label
            }}</SelectItem>
          </SelectContent>
        </Select>

        <!-- Car model filter -->
        <Select v-model="modelFilter">
          <SelectTrigger>
            <Funnel />
            <SelectValue placeholder="All Models" />
          </SelectTrigger>

          <SelectContent>
            <SelectItem v-for="opt in modelFilterOptions" :key="opt.label" :value="opt.value">{{
              opt.label
            }}</SelectItem>
          </SelectContent>
        </Select>

        <!-- Year range filter -->
        <Popover v-model:open="yearRangeFilterPopover">
          <PopoverTrigger asChild>
            <Button variant="outline">
              <Funnel />
              <span v-if="yearRangeFilter.length > 0">{{ formatYearRange(yearRangeFilter) }}</span>
              <span v-else>Year Range</span>
            </Button>
          </PopoverTrigger>

          <PopoverContent>
            <Slider
              class="cursor-pointer"
              v-model="yearRangeFilter"
              :step="1"
              :min="2020"
              :max="new Date().getFullYear()"
            />

            <Button variant="outline" class="mt-2" @click="handleFilterYearRange">Filter</Button>
          </PopoverContent>
        </Popover>
      </div>

      <div v-if="loading || !items" class="max-w-7xl mx-auto space-y-2">
        <Skeleton v-for="n in 10" :key="n" class="bg-accent w-full h-10" />
      </div>

      <Table v-else>
        <TableCaption>
          <div class="flex flex-wrap justify-start gap-x-6 gap-y-1 text-xs">
            <span
              ><span class="font-medium text-foreground">Item Code</span>: unique part
              identifier</span
            >
            <span
              ><span class="font-medium text-foreground">Item Name</span>: part name (EN / KH)</span
            >
            <span><span class="font-medium text-foreground">Make</span>: vehicle manufacturer</span>
            <span
              ><span class="font-medium text-foreground">Model</span>: vehicle model this part
              fits</span
            >
            <span
              ><span class="font-medium text-foreground">Years</span>: compatible model year</span
            >
            <span
              ><span class="font-medium text-foreground">Origin</span>: manufacturer's country of
              origin</span
            >
          </div>
        </TableCaption>
        <TableHeader>
          <TableRow class="bg-primary text-primary-foreground hover:bg-primary">
            <TableHead>No</TableHead>
            <TableHead class="w-30">Item Code</TableHead>
            <TableHead>Item Name</TableHead>
            <TableHead>Make</TableHead>
            <TableHead>Model</TableHead>
            <TableHead class="w-20">Year</TableHead>
            <TableHead>Origin</TableHead>
            <TableHead>Buying Price</TableHead>
            <TableHead>Selling Price</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow
            v-for="item in items"
            :key="item.item_code"
            class="cursor-pointer"
            @click="goToItem(item.item_id)"
          >
            <TableCell>{{ item.no }}</TableCell>
            <TableCell class="font-mono text-sm">{{ item.item_code }}</TableCell>

            <TableCell>
              <div class="font-medium">{{ item.item_name_en }}</div>
              <div v-if="item.item_name_kh" class="text-sm text-muted-foreground">
                {{ item.item_name_kh }}
              </div>
            </TableCell>

            <TableCell>{{ item.item_year[0]?.car_model.make.make_name }}</TableCell>

            <TableCell>{{ item.item_year[0]?.car_model.car_model_name }}</TableCell>

            <TableCell>
              {{ item.item_year[0]?.year_name }}
              <span v-if="item.item_year.length > 1">
                to {{ item.item_year[item.item_year.length - 1]?.year_name }}
              </span>
            </TableCell>

            <TableCell>{{ item.item_year[0]?.car_model.make.make_country_of_origin }}</TableCell>

            <TableCell>{{
              item.item_buying_price ? `$${item.item_buying_price}` : 'N/A'
            }}</TableCell>

            <TableCell>{{
              item.item_selling_price ? `$${item.item_selling_price}` : 'N/A'
            }}</TableCell>
          </TableRow>
        </TableBody>
      </Table>

      <PaginatorComponent
        :totalPages="totalPages"
        v-model:currentPage="currentPage"
        v-model:pageSize="pageSize"
      />
    </CardContent>
  </Card>
</template>
