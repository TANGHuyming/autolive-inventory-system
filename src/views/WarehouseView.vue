<script setup>
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { MoreHorizontal, Search } from '@lucide/vue'
import { onMounted, ref, watch } from 'vue'
import { Field, FieldGroup, FieldLabel, FieldSet } from '@/components/ui/field'
import PaginatorComponent from '@/components/PaginatorComponent.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useWarehouseStore } from '@/stores/WarehouseStore'
import { storeToRefs } from 'pinia'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'vue-sonner'

const searchQuery = ref('')
const searchDebounce = ref('')
const currentPage = ref(1)
const totalPages = ref(1)
const pageSize = ref(10)
const route = useRoute()
const router = useRouter()
const warehouseStore = useWarehouseStore()
const { warehouses, loading, error } = storeToRefs(warehouseStore)
const { fetchWarehouses, createWarehouse } = warehouseStore

const showWarehouseForm = ref(false)

const warehouseForm = ref({
  warehouseName: '',
  city: '',
  district: '',
  commune: '',
  village: '',
  street: '',
  houseNumber: '',
})

const handleResetWarehouseForm = () => {
  warehouseForm.value = {
    warehouseName: '',
    city: '',
    district: '',
    commune: '',
    village: '',
    street: '',
    houseNumber: '',
  }
}

const validateWarehouseForm = () => {
  try {
    if (warehouseForm.value.warehouseName.trim().length === 0) {
      throw new Error('Warehouse name is required')
    }

    return true
  } catch (err) {
    toast.error('Validated failed', {
      description: err.message,
      position: 'top-center',
    })
    return false
  }
}

const toPayload = (warehouse) => {
  return {
    name: warehouse.warehouseName,
    city: warehouse.city,
    district: warehouse.district,
    commune: warehouse.commune,
    village: warehouse.village,
    street: warehouse.street,
    house_number: warehouse.houseNumber,
  }
}

const handleSubmitWarehouseForm = async () => {
  try {
    const payload = toPayload(warehouseForm.value)
    await createWarehouse(payload)
  } catch (err) {
    // Handle error if needed
  } finally {
    showWarehouseForm.value = false
    handleResetWarehouseForm()
    await fetchWarehouses()
  }
}

const handleSearch = async () => {
  router.push({
    query: {
      ...route.query,
      page: 1,
      searchQuery: !searchQuery.value.trim() ? undefined : searchQuery.value.trim(),
    },
  })
}

const goToWarehouse = (value) => {
  router.push(`/warehouses/${value}`)
}

async function loadWarehouses(params = {}) {
  try {
    const result = await fetchWarehouses(params)
    totalPages.value = result.meta.pagination.total_pages ?? 1
  } catch (err) {
    console.error(err)
  }
}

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

    loadWarehouses({
      ...route.query,
    })
  },
  { deep: true },
)

onMounted(() => {
  loadWarehouses({
    ...route.query,
  })
})
</script>

<template>
  <Card class="max-w-7xl mx-auto overflow-scroll my-5">
    <CardHeader class="text-2xl font-bold text-primary">Warehouse List</CardHeader>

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

        <Dialog v-model:open="showWarehouseForm">
          <DialogTrigger asChild>
            <Button
              variant="default"
              class="cursor-pointer"
              @click="
                () => {
                  showWarehouseForm = true
                }
              "
              >Add Warehouse</Button
            >
          </DialogTrigger>

          <DialogContent class="min-w-[90vw] max-h-[70vh] overflow-auto">
            <DialogHeader>
              <DialogTitle> Add a new warehouse </DialogTitle>
              <DialogDescription>
                Fill in the form below to add a new warehouse to the database
              </DialogDescription>
            </DialogHeader>
            <FieldSet>
              <FieldGroup class="grid grid-cols-1 sm:grid-cols-2 gap-x-2 gap-y-6">
                <Field>
                  <FieldLabel for="warehouseName">Warehouse Name</FieldLabel>
                  <Input
                    class="text-sm"
                    id="warehouseName"
                    type="text"
                    placeholder="Enter warehouse name..."
                    v-model="warehouseForm.warehouseName"
                    @input:v-model="(e) => (warehouseForm.warehouseName = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="city">City</FieldLabel>
                  <Input
                    class="text-sm"
                    id="city"
                    type="text"
                    placeholder="Enter city name..."
                    v-model="warehouseForm.city"
                    @input:v-model="(e) => (warehouseForm.city = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="district">District</FieldLabel>
                  <Input
                    class="text-sm"
                    id="district"
                    type="text"
                    placeholder="Enter district name..."
                    v-model="warehouseForm.district"
                    @input:v-model="(e) => (warehouseForm.district = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="commune">Commune</FieldLabel>
                  <Input
                    class="text-sm"
                    id="commune"
                    type="text"
                    placeholder="Enter commune name..."
                    v-model="warehouseForm.commune"
                    @input:v-model="(e) => (warehouseForm.commune = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="village">Village</FieldLabel>
                  <Input
                    class="text-sm"
                    id="village"
                    type="text"
                    placeholder="Enter village name..."
                    v-model="warehouseForm.village"
                    @input:v-model="(e) => (warehouseForm.village = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="street">Street</FieldLabel>
                  <Input
                    class="text-sm"
                    id="street"
                    type="text"
                    placeholder="Enter street name..."
                    v-model="warehouseForm.street"
                    @input:v-model="(e) => (warehouseForm.street = e.target.value)"
                  />
                </Field>

                <Field>
                  <FieldLabel for="houseNumber">House Number</FieldLabel>
                  <Input
                    class="text-sm"
                    id="houseNumber"
                    type="number"
                    placeholder="Enter number name..."
                    v-model="warehouseForm.houseNumber"
                    @input:v-model="(e) => (warehouseForm.houseNumber = e.target.value)"
                  />
                </Field>

                <Field class="col-span-full grid grid-cols-1 sm:grid-cols-2">
                  <Button
                    class="cursor-pointer"
                    variant="outline"
                    @click="handleResetWarehouseForm"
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
                        if (validateWarehouseForm()) {
                          handleSubmitWarehouseForm()
                        }
                      }
                    "
                  >
                    Confirm Submission
                  </Button>
                </Field>
              </FieldGroup>
            </FieldSet>
          </DialogContent>
        </Dialog>
      </div>

      <div v-if="loading || !warehouses" class="max-w-7xl mx-auto space-y-2">
        <Skeleton v-for="n in 10" :key="n" class="bg-accent w-full h-10" />
      </div>

      <Table v-else>
        <TableCaption> A list of all available warehouses </TableCaption>
        <TableHeader>
          <TableRow class="bg-primary text-primary-foreground hover:bg-primary">
            <TableHead>No</TableHead>
            <TableHead class="w-30">Warehouse Name</TableHead>
            <TableHead>City</TableHead>
            <TableHead>District</TableHead>
            <TableHead>Commune</TableHead>
            <TableHead>Village</TableHead>
            <TableHead>Street</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          <TableRow
            v-for="warehouse in warehouses"
            :key="warehouse.warehouse_id"
            class="cursor-pointer"
            @click="goToWarehouse(warehouse.warehouse_id)"
          >
            <TableCell>{{ warehouse.no }}</TableCell>
            <TableCell>
              <div class="font-medium">{{ warehouse.warehouse_name }}</div>
              <div v-if="warehouse.warehouse_name_khmer" class="text-sm text-muted-foreground">
                {{ warehouse.warehouse_name_khmer }}
              </div>
            </TableCell>

            <TableCell>{{ warehouse.city }}</TableCell>

            <TableCell>{{ warehouse.district }}</TableCell>

            <TableCell>{{ warehouse.commune }}</TableCell>

            <TableCell>{{ warehouse.village }}</TableCell>

            <TableCell>{{ warehouse.street }}</TableCell>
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
