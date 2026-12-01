import { BrandLogo } from '../ui/BrandLogo'

export function Logo({ light = false }: { light?: boolean }) {
    return (
        <div className="flex items-center gap-2.5">
            {/* El ícono es decorativo: el nombre ya está escrito al lado */}
            <div aria-hidden="true">
                <BrandLogo size={36} showName={false} light={light} />
            </div>
            <span className={`text-lg font-bold tracking-tight ${light ? 'text-white' : 'text-navy'}`}>
                Jetty<span className="text-turquoise">Wallet</span>
            </span>
        </div>
    )
}